import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { DISTRICTS } from '../data/raithaData';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Globe,
  MapPin,
  Zap,
  ExternalLink,
  Trash2,
  Loader2,
  Bot,
  User as UserIcon,
  Database,
  Navigation,
  MessageSquareText,
} from 'lucide-react';

export interface GroundingSource {
  type: 'web' | 'maps';
  title: string;
  uri: string;
  snippet?: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'model';
  content: string;
  mode?: 'search' | 'maps' | 'fast';
  sources?: GroundingSource[];
  timestamp: string;
}

interface GeminiFarmerChatProps {
  farmerDistrictId: string;
  onSpeakText?: (text: string, lang?: string) => void;
  onStopSpeaking?: () => void;
  isSpeaking?: boolean;
}

export const GeminiFarmerChat: React.FC<GeminiFarmerChatProps> = ({
  farmerDistrictId,
  onSpeakText,
  onStopSpeaking,
  isSpeaking,
}) => {
  const { language } = useLanguage();
  const { user, firebaseUser, getIdToken, openLoginModal } = useAuth();

  const [mode, setMode] = useState<'search' | 'maps' | 'fast'>('search');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const activeDistrict = DISTRICTS.find((d) => d.id === farmerDistrictId) || DISTRICTS[0];

  // Get GPS location optionally for Maps Grounding
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          // Fall back cleanly to selected district coordinates
          setUserCoords({ lat: activeDistrict.lat, lng: activeDistrict.lng });
        },
        { timeout: 5000 }
      );
    } else {
      setUserCoords({ lat: activeDistrict.lat, lng: activeDistrict.lng });
    }
  }, [activeDistrict.lat, activeDistrict.lng]);

  // Load persisted Cloud SQL chat history when authenticated via Firebase
  useEffect(() => {
    let cancelled = false;
    async function loadHistory() {
      if (!firebaseUser) return;
      try {
        const token = await getIdToken();
        if (!token) return;
        const res = await fetch('/api/ai/chat/history', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(
            data.messages.map((m: any) => ({
              id: String(m.id),
              role: m.role === 'user' ? 'user' : 'model',
              content: m.content,
              sources: m.groundingSources ? JSON.parse(m.groundingSources) : [],
              timestamp: m.createdAt
                ? new Date(m.createdAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '',
            }))
          );
        }
      } catch {
        // Ignore history fetch errors cleanly
      }
    }
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [firebaseUser]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const starterPrompts =
    language === 'kn'
      ? [
          {
            label: 'ಹತ್ತಿರದ ಎಪಿಎಂಸಿ & ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಹುಡುಕಿ',
            prompt: `${activeDistrict.kn} (${activeDistrict.en}) ಹತ್ತಿರ ಇರುವ ಪ್ರಮುಖ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು, ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಮತ್ತು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರಗಳನ್ನು ತಿಳಿಸಿ`,
            mode: 'maps' as const,
          },
          {
            label: 'ಇಂದಿನ ರಾಗಿ ಮತ್ತು ತೊಗರಿ ಎಂಎಸ್‌ಪಿ ಬೆಲೆ',
            prompt: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಇಂದಿನ ರಾಗಿ, ತೊಗರಿ ಮತ್ತು ಮೆಕ್ಕೆಜೋಳದ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP) ಎಷ್ಟು ಇದೆ?',
            mode: 'search' as const,
          },
          {
            label: 'ಟೊಮೆಟೊ ಎಲೆ ಸುರುಳಿ ರೋಗಕ್ಕೆ ಪರಿಹಾರ',
            prompt: 'ಟೊಮೆಟೊ ಬೆಳೆಗೆ ಎಲೆ ಸುರುಳಿ ರೋಗ (Leaf Curl Virus) ಬಂದಿದೆ. ಇದಕ್ಕೆ ಸಾವಯವ ಮತ್ತು ರಾಸಾಯನಿಕ ಪರಿಹಾರ ತಿಳಿಸಿ.',
            mode: 'fast' as const,
          },
          {
            label: 'ಪಿಎಂ-ಕಿಸಾನ್ ಮತ್ತು ಕರ್ನಾಟಕ ಕೃಷಿ ಯೋಜನೆಗಳು',
            prompt: 'ಕರ್ನಾಟಕ ರೈತರಿಗೆ ಈಗ ಲಭ್ಯವಿರುವ ಪ್ರಮುಖ ಸರ್ಕಾರಿ ಸಹಾಯಧನ ಯೋಜನೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ ತಿಳಿಸಿ.',
            mode: 'search' as const,
          },
        ]
      : [
          {
            label: `Nearby Cold Storage & APMC Yards in ${activeDistrict.en}`,
            prompt: `Find nearby APMC markets, cold storage facilities, and Raitha Samparka Kendras near ${activeDistrict.en}, Karnataka`,
            mode: 'maps' as const,
          },
          {
            label: 'Latest Karnataka MSP for Ragi & Tur Dal',
            prompt: 'What is the latest government MSP in Karnataka for Ragi, Tur Dal, and Maize for the current season?',
            mode: 'search' as const,
          },
          {
            label: 'Organic control for Tomato Leaf Curl',
            prompt: 'My tomato crop shows leaf curling and yellowing. Give me organic and CIBRC-approved spray recommendations.',
            mode: 'fast' as const,
          },
          {
            label: 'PM-KISAN & Krishi Bhagya subsidies',
            prompt: 'List active Karnataka state agriculture subsidy schemes and eligibility steps for small farmers.',
            mode: 'search' as const,
          },
        ];

  const handleSend = async (overrideText?: string, overrideMode?: 'search' | 'maps' | 'fast') => {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend || isLoading) return;

    const effectiveMode = overrideMode ?? mode;
    if (overrideMode) setMode(overrideMode);

    setErrorMsg(null);
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: textToSend,
      mode: effectiveMode,
      timestamp: nowTime,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    if (!overrideText) setInput('');
    setIsLoading(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const token = await getIdToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const coords = userCoords || { lat: activeDistrict.lat, lng: activeDistrict.lng };

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: textToSend,
          mode: effectiveMode,
          language,
          district: activeDistrict.en,
          location: coords,
          history: updatedHistory.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI response failed');
      }

      const assistantMsg: ChatMessageItem = {
        id: `m-${Date.now()}`,
        role: 'model',
        content: data.reply || '',
        mode: effectiveMode,
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (autoSpeak && onSpeakText && assistantMsg.content) {
        const cleanSpeech = assistantMsg.content
          .replace(/[*#`[\]()]/g, ' ')
          .replace(/https?:\/\/\S+/g, '')
          .slice(0, 420);
        onSpeakText(cleanSpeech, language === 'kn' ? 'kn' : 'en');
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (language === 'kn'
            ? 'ಕ್ಷಮಿಸಿ, ಸಲಹೆ ಪಡೆಯುವಾಗ ದೋಷ ಉಂಟಾಯಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to reach AI Krishi Advisor right now. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsRecording(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg(
        language === 'kn'
          ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ ಧ್ವನಿ ಬೆಂಬಲ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.'
          : 'Voice microphone input is not supported in this browser. Please type your question.'
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        setInput(spoken);
        handleSend(spoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleClearChat = async () => {
    setMessages([]);
    if (firebaseUser) {
      try {
        const token = await getIdToken();
        if (token) {
          await fetch('/api/ai/chat/history', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Card */}
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-emerald-800/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>
                {language === 'kn'
                  ? 'ಎಐ ಕೃಷಿ ಸಲಹೆಗಾರ · ಗೂಗಲ್ ಸರ್ಚ್ & ಮ್ಯಾಪ್ಸ್ ಆಧಾರಿತ'
                  : 'AI Krishi Advisor · Live Search, Maps & Voice'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display">
              {language === 'kn'
                ? 'ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ — ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ'
                : 'Ask Anything About Crops, Mandis, Weather & Schemes'}
            </h1>
            <p className="text-xs text-emerald-200/85">
              {language === 'kn'
                ? `ಸ್ಥಳ: ${activeDistrict.kn} · ರಿಯಲ್-ಟೈಮ್ ಗೂಗಲ್ ಹುಡುಕಾಟ, ಹತ್ತಿರದ ಎಪಿಎಂಸಿ ನಕ್ಷೆ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಸಂಭಾಷಣೆ`
                : `Location: ${activeDistrict.en} · Real-time Google Search grounding, nearby Google Maps places, and Kannada/English voice`}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Voice Auto-Speak Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isSpeaking && onStopSpeaking) onStopSpeaking();
                setAutoSpeak((v) => !v);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                autoSpeak
                  ? 'bg-amber-400 text-emerald-950 border-amber-300'
                  : 'bg-white/10 text-emerald-100 border-white/15 hover:bg-white/20'
              }`}
              title="Toggle Voice Conversation Mode"
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>
                {language === 'kn'
                  ? autoSpeak
                    ? 'ಧ್ವನಿ ಉತ್ತರ: ಆನ್'
                    : 'ಧ್ವನಿ ಉತ್ತರ: ಆಫ್'
                  : autoSpeak
                  ? 'Voice Mode: ON'
                  : 'Voice Mode: OFF'}
              </span>
            </button>

            {firebaseUser ? (
              <span className="px-3 py-2 rounded-xl bg-emerald-800/80 border border-emerald-600 text-[11px] font-semibold text-emerald-100 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'kn' ? 'ಕ್ಲೌಡ್ ಸೇವ್ ಸಕ್ರಿಯ' : 'Cloud SQL Synced'}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-amber-200 cursor-pointer"
              >
                {language === 'kn' ? 'ಚಾಟ್ ಸೇವ್ ಮಾಡಲು ಲಾಗಿನ್ ಆಗಿ' : 'Sign in to Save History'}
              </button>
            )}
          </div>
        </div>

        {/* Grounding Mode Segmented Switcher */}
        <div className="mt-4 pt-4 border-t border-emerald-800/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-slate-950/50 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setMode('search')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === 'search'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-emerald-200 hover:bg-white/10'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಲೈವ್ ಗೂಗಲ್ ಹುಡುಕಾಟ' : 'Live Google Search'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('maps')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === 'maps'
                  ? 'bg-amber-400 text-emerald-950 shadow-sm'
                  : 'text-emerald-200 hover:bg-white/10'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಹತ್ತಿರದ ಸ್ಥಳಗಳು (Maps)' : 'Nearby Places (Maps)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('fast')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === 'fast'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-emerald-200 hover:bg-white/10'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ತ್ವರಿತ ಕೃಷಿ ಸಲಹೆ' : 'Fast Advisor'}</span>
            </button>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="text-xs text-emerald-200/80 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಚಾಟ್ ತೆರವುಗೊಳಿಸಿ' : 'Clear Chat'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Chat Conversation Window */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[460px] max-h-[640px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-xs">
                <MessageSquareText className="w-7 h-7" />
              </div>
              <div className="max-w-lg mx-auto space-y-1">
                <h3 className="font-bold text-slate-900 text-base">
                  {language === 'kn'
                    ? 'ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ಇಂದು ನಿಮಗೆ ಯಾವ ಕೃಷಿ ಮಾಹಿತಿ ಬೇಕು?'
                    : 'Namaskara! How can I assist your farm today?'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'kn'
                    ? 'ಕೆಳಗಿನ ಯಾವುದಾದರೂ ಪ್ರಶ್ನೆ ಒತ್ತಿ ಅಥವಾ ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ.'
                    : 'Tap a quick prompt below, type a question, or tap the microphone to speak directly.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto text-left">
                {starterPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(item.prompt, item.mode)}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                      {item.mode === 'maps' ? (
                        <MapPin className="w-3 h-3 text-amber-600" />
                      ) : item.mode === 'search' ? (
                        <Globe className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Zap className="w-3 h-3 text-sky-600" />
                      )}
                      <span>
                        {item.mode === 'maps'
                          ? 'Google Maps Grounding'
                          : item.mode === 'search'
                          ? 'Google Search Grounding'
                          : 'Fast Krishi Advice'}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-900 block">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      isUser
                        ? 'bg-emerald-800 text-white rounded-tr-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>

                    {/* Grounding Sources & Google Maps Place Links */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          {language === 'kn' ? 'ಅಧಿಕೃತ ಮೂಲಗಳು & ನಕ್ಷೆ ಲಿಂಕ್‌ಗಳು' : 'Verified Sources & Map Links'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                                src.type === 'maps'
                                  ? 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                              }`}
                            >
                              {src.type === 'maps' ? (
                                <Navigation className="w-3 h-3 shrink-0" />
                              ) : (
                                <Globe className="w-3 h-3 shrink-0" />
                              )}
                              <span className="truncate max-w-[200px]">{src.title}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Message Footer Actions */}
                    <div
                      className={`mt-2 flex items-center justify-between gap-3 text-[10px] ${
                        isUser ? 'text-emerald-200' : 'text-slate-400'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {!isUser && onSpeakText && (
                        <button
                          type="button"
                          onClick={() => {
                            const cleanSpeech = msg.content
                              .replace(/[*#`[\]()]/g, ' ')
                              .replace(/https?:\/\/\S+/g, '')
                              .slice(0, 450);
                            onSpeakText(cleanSpeech, language === 'kn' ? 'kn' : 'en');
                          }}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{language === 'kn' ? 'ಕೇಳಿ' : 'Listen'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-slate-600 flex items-center gap-2 shadow-2xs">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                <span>
                  {mode === 'maps'
                    ? language === 'kn'
                      ? 'ಗೂಗಲ್ ನಕ್ಷೆಯಲ್ಲಿ ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ...'
                      : 'Searching nearby places on Google Maps...'
                    : mode === 'search'
                    ? language === 'kn'
                      ? 'ಲೈವ್ ಗೂಗಲ್ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ...'
                      : 'Searching live agricultural updates...'
                    : language === 'kn'
                    ? 'ಕೃಷಿ ಸಲಹೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...'
                    : 'Preparing agricultural advice...'}
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={handleToggleVoiceInput}
            className={`p-3 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isRecording
                ? 'bg-rose-500 text-white border-rose-600 animate-pulse shadow-md'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
            title={language === 'kn' ? 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ' : 'Speak your question'}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'kn'
                ? 'ನಿಮ್ಮ ಬೆಳೆ, ಮಂಡಿ ದರ, ರೋಗ ಅಥವಾ ಹತ್ತಿರದ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಬಗ್ಗೆ ಕೇಳಿ...'
                : 'Ask about crop prices, diseases, subsidies, or nearby APMCs...'
            }
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-hidden text-slate-900"
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-3 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">{language === 'kn' ? 'ಕಳುಹಿಸಿ' : 'Ask AI'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
