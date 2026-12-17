import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { PAGE_INTRODUCTIONS, PageIntro } from '../data/pageIntroductions';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Headphones,
  Check
} from 'lucide-react';

interface PageVoiceGuideBannerProps {
  activeTab: string;
  isSpeaking: boolean;
  speakingText: string | null;
  onSpeakText: (text: string, lang?: string) => void;
  onStopSpeaking: () => void;
}

const AUTO_VOICE_STORAGE_KEY = 'raitha_auto_voice_enabled_v1';

export const PageVoiceGuideBanner: React.FC<PageVoiceGuideBannerProps> = ({
  activeTab,
  isSpeaking,
  onSpeakText,
  onStopSpeaking,
}) => {
  const { language, t } = useLanguage();
  const intro: PageIntro = PAGE_INTRODUCTIONS[activeTab] || PAGE_INTRODUCTIONS.home;
  const lastSpokenKeyRef = useRef<string | null>(null);

  const [autoVoiceEnabled, setAutoVoiceEnabled] = React.useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(AUTO_VOICE_STORAGE_KEY);
        if (saved !== null) return saved === 'true';
      }
    } catch {
      // ignore
    }
    return false;
  });

  const toggleAutoVoice = () => {
    const next = !autoVoiceEnabled;
    setAutoVoiceEnabled(next);
    try {
      localStorage.setItem(AUTO_VOICE_STORAGE_KEY, String(next));
    } catch {
      // ignore
    }
    if (!next && isSpeaking) {
      onStopSpeaking();
    }
  };

  const spokenMessage =
    intro?.spoken?.[language] ||
    intro?.spoken?.kn ||
    intro?.spoken?.en ||
    '';

  const badgeText =
    intro?.badges?.[language] ||
    (language === 'kn' ? intro?.badgeKn : intro?.badgeEn) ||
    'Guide';

  const titleText =
    intro?.titles?.[language] ||
    (language === 'kn' ? intro?.titleKn : intro?.titleEn) ||
    '';

  const handlePlayGuide = () => {
    if (isSpeaking) {
      onStopSpeaking();
    } else {
      onSpeakText(spokenMessage, language);
    }
  };

  // Speak when tab changes OR when user switches native language while auto-voice is active
  useEffect(() => {
    if (!autoVoiceEnabled || !spokenMessage) return;

    const currentKey = `${activeTab}:${language}`;
    if (lastSpokenKeyRef.current !== currentKey) {
      lastSpokenKeyRef.current = currentKey;

      const timer = setTimeout(() => {
        try {
          onSpeakText(spokenMessage, language);
        } catch (e) {
          console.warn('[PageVoiceGuide] Auto-speak paused by browser policy:', e);
        }
      }, 350);

      return () => clearTimeout(timer);
    }
  }, [activeTab, autoVoiceEnabled, language, onSpeakText, spokenMessage]);

  const quickTips = language === 'kn' ? intro.quickTipsKn : intro.quickTipsEn;

  return (
    <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-2xl border border-emerald-700/60 shadow-md p-4 sm:p-5 relative overflow-hidden transition-all">
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-emerald-950 text-[11px] font-bold uppercase tracking-wider shadow-xs">
              <Headphones className="w-3.5 h-3.5" />
              <span>{badgeText}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-800/80 text-emerald-200 text-[10px] font-semibold border border-emerald-700">
              ✨ {t('voice.studioBadge', 'Studio AI HD Voice')}
            </span>

            {isSpeaking && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-mono font-semibold border border-emerald-500/40 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>{t('voice.speakingGuide', 'Speaking Page Guide...')}</span>
              </span>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-bold text-white font-display leading-snug">
            {titleText}
          </h2>

          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-3xl">
            {spokenMessage}
          </p>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            {quickTips.map((tip, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[11px] text-amber-200 bg-emerald-900/80 px-2 py-0.5 rounded-md border border-emerald-700/50"
              >
                <Check className="w-3 h-3 text-emerald-400" />
                <span>{tip}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-emerald-800/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayGuide}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 ${
                isSpeaking
                  ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse shadow-rose-600/50'
                  : 'bg-amber-400 hover:bg-amber-300 text-emerald-950 shadow-amber-400/30'
              }`}
              title={t('voice.listenGuide', 'Listen to Guide')}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>{t('voice.stop', 'Stop Audio')}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-950" />
                  <span>{t('voice.listenGuide', 'Listen to Guide')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSpeakText(spokenMessage, language)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition-colors cursor-pointer"
              title={t('voice.replay', 'Replay Guide')}
            >
              <RotateCcw className="w-4 h-4 text-emerald-300" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleAutoVoice}
            className="text-[10px] text-emerald-300/80 hover:text-white flex items-center gap-1 transition-colors underline cursor-pointer"
            title="Automatically explain each page when opened"
          >
            <span>
              {autoVoiceEnabled
                ? t('voice.autoOn', '✓ Auto-Voice Active on page open')
                : t('voice.autoOff', '✕ Auto-Voice Muted')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
