import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Volume2, VolumeX, Mic, MicOff, Gauge } from 'lucide-react';

interface VoiceSpeechBarProps {
  isSpeaking: boolean;
  speakingText: string | null;
  onStopSpeaking: () => void;
  isListening: boolean;
  onStopListening: () => void;
  speechRate?: number;
  onSetSpeechRate?: (rate: number) => void;
  activeVoiceName?: string;
}

export const VoiceSpeechBar: React.FC<VoiceSpeechBarProps> = ({
  isSpeaking,
  speakingText,
  onStopSpeaking,
  isListening,
  onStopListening,
  speechRate = 0.94,
  onSetSpeechRate,
  activeVoiceName,
}) => {
  const { language } = useLanguage();

  if (!isSpeaking && !isListening) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[94%] sm:w-[90%] animate-in slide-in-from-bottom-4 duration-300 no-print">
      <div className="bg-emerald-950/98 text-white backdrop-blur-xl rounded-2xl p-4 shadow-2xl border-2 border-emerald-600/80 ring-2 ring-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-hidden">
          {/* Animated Avatar / Audio Equalizer */}
          {isSpeaking ? (
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0 shadow-md relative overflow-hidden">
              <div className="flex items-end justify-center gap-0.5 h-5 w-5">
                <span className="w-1 bg-emerald-950 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3" />
                <span className="w-1 bg-emerald-950 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-5" />
                <span className="w-1 bg-emerald-950 rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-4" />
                <span className="w-1 bg-emerald-950 rounded-full animate-[pulse_0.5s_ease-in-out_infinite] h-2" />
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-md animate-bounce">
              <Mic className="w-5 h-5" />
            </div>
          )}

          <div className="overflow-hidden pr-2 flex-1">
            <div className="flex items-center gap-2 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
              {isSpeaking ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span className="text-amber-300 font-bold">{language === 'kn' ? 'ಸ್ಟುಡಿಯೋ ಎಐ ಧ್ವನಿ (Studio AI Voice)' : 'Studio AI Voice'}</span>
                  <span className="text-emerald-300 text-[9px] font-semibold bg-emerald-900/90 px-1.5 py-0.2 rounded-full border border-emerald-700">
                    HD Clarity
                  </span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping inline-block" />
                  <span>{language === 'kn' ? 'ಆಲಿಸಲಾಗುತ್ತಿದೆ... (ಹೇಳಿ)' : 'Listening to your voice...'}</span>
                </>
              )}
            </div>

            <p className="text-xs text-emerald-50 font-medium line-clamp-2 mt-0.5 leading-snug">
              {isSpeaking
                ? speakingText
                : language === 'kn'
                ? 'ಬೆಳೆ ಅಥವಾ ಎಪಿಎಂಸಿ ಹೆಸರು ಹೇಳಿ (ಉದಾ: ಟೊಮೆಟೊ, ಕೋಲಾರ)...'
                : 'Say crop name or mandi (e.g., Tomato, Kolar APMC)...'}
            </p>
          </div>
        </div>

        {/* Controls: Speed selector and Stop button */}
        <div className="shrink-0 flex items-center gap-2 self-end sm:self-center border-t sm:border-t-0 border-emerald-900/60 pt-2 sm:pt-0 w-full sm:w-auto justify-between sm:justify-end">
          {/* Speed Toggle */}
          {isSpeaking && onSetSpeechRate && (
            <div className="flex items-center gap-1 bg-emerald-900/70 p-1 rounded-xl border border-emerald-800 text-[10px] font-bold">
              {[
                { label: '0.85x', rate: 0.85, title: 'Slow & Clear' },
                { label: '1.0x', rate: 0.94, title: 'Natural' },
                { label: '1.15x', rate: 1.15, title: 'Brisk' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSetSpeechRate(s.rate)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    Math.abs(speechRate - s.rate) < 0.05
                      ? 'bg-amber-400 text-emerald-950 font-extrabold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  title={s.title}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {isSpeaking && (
            <button
              onClick={onStopSpeaking}
              className="px-3.5 py-1.5 bg-white/15 hover:bg-white/25 active:scale-95 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-white/20 touch-manipulation cursor-pointer"
              title="Stop speaking"
            >
              <VolumeX className="w-3.5 h-3.5 text-amber-300" />
              <span>{language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</span>
            </button>
          )}

          {isListening && (
            <button
              onClick={onStopListening}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md touch-manipulation cursor-pointer"
              title="Stop listening"
            >
              <MicOff className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಮುಗಿದಿದೆ' : 'Done'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
