import { useState, useRef, useCallback } from 'react';

const getSpeechLangCode = (l: string): string => {
  const map: Record<string, string> = {
    kn: 'kn-IN',
    hi: 'hi-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    mr: 'mr-IN',
    ml: 'ml-IN',
    bn: 'bn-IN',
    gu: 'gu-IN',
    pa: 'pa-IN',
    or: 'or-IN',
    en: 'en-IN',
  };
  return map[l.toLowerCase()] || 'kn-IN';
};

/**
 * Splits long text into <=160 char sentence/clause chunks so backend Google TTS never fails on URL length limits.
 */
function chunkTextForTts(input: string, maxLen = 160): string[] {
  const normalized = String(input || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const rawSentences = normalized.split(/(?<=[.!?।])\s+|(?<=,)\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const part of rawSentences) {
    if (!part) continue;
    if ((current ? `${current} ${part}` : part).length <= maxLen) {
      current = current ? `${current} ${part}` : part;
    } else {
      if (current) chunks.push(current);
      if (part.length <= maxLen) {
        current = part;
      } else {
        // Hard word wrap for very long phrases without punctuation
        const words = part.split(' ');
        let buf = '';
        for (const w of words) {
          if ((buf ? `${buf} ${w}` : w).length <= maxLen) {
            buf = buf ? `${buf} ${w}` : w;
          } else {
            if (buf) chunks.push(buf);
            buf = w.slice(0, maxLen);
          }
        }
        current = buf;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function useVoiceAssistant() {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingText, setSpeakingText] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechSessionRef = useRef<number>(0);

  const stopSpeaking = useCallback(() => {
    speechSessionRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsSpeaking(false);
    setSpeakingText('');
  }, []);

  const speakWithBrowserFallback = useCallback(
    (text: string, lang: string, sessionId: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (speechSessionRef.current === sessionId) {
          setIsSpeaking(false);
          setSpeakingText('');
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const targetLangCode = getSpeechLangCode(lang);
        utterance.lang = targetLangCode;
        utterance.rate = speechRate;

        const voices = window.speechSynthesis.getVoices();
        const matchingVoice = voices.find(
          (v) =>
            v.lang.toLowerCase() === targetLangCode.toLowerCase() ||
            v.lang.toLowerCase().startsWith(lang.toLowerCase())
        );
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }

        utterance.onend = () => {
          if (speechSessionRef.current === sessionId) {
            setIsSpeaking(false);
            setSpeakingText('');
          }
        };
        utterance.onerror = () => {
          if (speechSessionRef.current === sessionId) {
            setIsSpeaking(false);
            setSpeakingText('');
          }
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        if (speechSessionRef.current === sessionId) {
          setIsSpeaking(false);
          setSpeakingText('');
        }
      }
    },
    [speechRate]
  );

  const speakText = useCallback(
    async (text: string, lang: string = 'kn') => {
      const cleanText = String(text || '').trim();
      if (!cleanText) return;

      stopSpeaking();
      const sessionId = speechSessionRef.current;
      const chunks = chunkTextForTts(cleanText, 160);

      setIsSpeaking(true);
      setSpeakingText(cleanText);

      try {
        for (const chunk of chunks) {
          if (speechSessionRef.current !== sessionId) return;

          const res = await fetch(
            `/api/ai/tts?text=${encodeURIComponent(chunk)}&lang=${encodeURIComponent(lang)}`
          );
          if (!res.ok) {
            throw new Error(`TTS fetch failed (${res.status})`);
          }
          const blob = await res.blob();
          if (speechSessionRef.current !== sessionId) return;

          const url = URL.createObjectURL(blob);
          await new Promise<void>((resolve, reject) => {
            if (speechSessionRef.current !== sessionId) {
              URL.revokeObjectURL(url);
              resolve();
              return;
            }
            const audio = new Audio(url);
            audio.playbackRate = speechRate;
            audioRef.current = audio;

            const cleanup = () => {
              URL.revokeObjectURL(url);
              if (audioRef.current === audio) {
                audioRef.current = null;
              }
            };

            audio.onended = () => {
              cleanup();
              resolve();
            };
            audio.onerror = () => {
              cleanup();
              reject(new Error('Audio element playback failed'));
            };

            audio.play().catch((playErr) => {
              cleanup();
              reject(playErr);
            });
          });
        }

        if (speechSessionRef.current === sessionId) {
          setIsSpeaking(false);
          setSpeakingText('');
        }
      } catch (err) {
        if (speechSessionRef.current !== sessionId) return;
        console.warn('Backend TTS playback fallback to Web Speech API:', err);
        speakWithBrowserFallback(cleanText, lang, sessionId);
      }
    },
    [speechRate, stopSpeaking, speakWithBrowserFallback]
  );

  const startListening = useCallback((onResult: (text: string) => void, lang: string = 'kn') => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = getSpeechLangCode(lang);
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const speechResult = event.results?.[0]?.[0]?.transcript;
      setIsListening(false);
      if (speechResult) {
        onResult(speechResult);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    setIsListening(false);
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
    isSpeaking,
    speakingText,
    speakText,
    stopSpeaking,
    speechRate,
    setSpeechRate,
    activeVoiceName: 'Neural Multilingual AI',
  };
}
