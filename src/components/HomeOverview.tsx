import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CROPS, DISTRICTS, MANDIS, MarketplaceLot, INITIAL_BUYERS } from '../data/raithaData';
import {
  TrendingUp,
  Calculator,
  ShoppingBag,
  CloudSun,
  ShieldCheck,
  PhoneCall,
  ArrowRight,
  Sparkles,
  Truck,
  Droplet,
  HeartPulse,
  Smartphone,
  RefreshCw,
  ExternalLink,
  Radio,
  Bot,
  Cpu,
  Landmark,
  Recycle,
  Building2
} from 'lucide-react';
import { useApmcLiveSync } from '../hooks/useApmcLiveSync';
import { computeLiveModalRate } from '../utils/apmcRates';
import { YieldForecaster } from './YieldForecaster';
import { CropCalendarReminders } from './CropCalendarReminders';
import { CropSeasonTimeline } from './CropSeasonTimeline';
import { WeatherEarlyWarningBanner } from './WeatherEarlyWarningBanner';

interface HomeOverviewProps {
  setActiveTab: (tab: string) => void;
  selectedCropId: string;
  setSelectedCropId: (cropId: string) => void;
  farmerDistrictId: string;
  setFarmerDistrictId: (districtId: string) => void;
  harvestQty: number;
  setHarvestQty: (qty: number) => void;
  onOpenInstallModal: () => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({
  setActiveTab,
  selectedCropId,
  setSelectedCropId,
  farmerDistrictId,
  setFarmerDistrictId,
  harvestQty,
  setHarvestQty,
  onOpenInstallModal,
  onSpeakText,
}) => {
  const { language, t, formatCurrency } = useLanguage();

  const selectedCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  const selectedDistrict = DISTRICTS.find((d) => d.id === farmerDistrictId) || DISTRICTS[0];

  // Read active marketplace lots from localStorage (starts empty, zero demo data)
  const [liveLots, setLiveLots] = useState<MarketplaceLot[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('raitha_marketplace_lots_v3');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Re-read live lots on focus/mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('raitha_marketplace_lots_v3');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setLiveLots(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const apmcSync = useApmcLiveSync(15000);

  // Quick net calculation sample using live APMC sync adjustment
  const sampleBoardPrice = computeLiveModalRate(
    selectedCrop.base,
    1.15,
    apmcSync.data?.adjustments?.[selectedCrop.id]
  );
  const sampleGross = harvestQty * sampleBoardPrice;
  const sampleFreight = Math.round(75 * 23); // ~75km pickup
  const sampleLoading = Math.round(harvestQty * 1.5);
  const sampleCess = Math.round(sampleGross * 0.015);
  const sampleNet = Math.max(0, sampleGross - sampleFreight - sampleLoading - sampleCess);
  const sampleNetPerKg = harvestQty > 0 ? (sampleNet / harvestQty).toFixed(1) : '0';

  return (
    <div className="space-y-8 pb-16">
      {/* Real-time APMC Price Change Notification Banner */}
      {apmcSync.recentNotification && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-900 text-white px-4 py-2.5 rounded-2xl shadow-lg border border-emerald-500/40 flex items-center justify-between gap-3 text-xs animate-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
              <span>
                <strong>{language === 'kn' ? 'ಲೈವ್ ಎಪಿಎಂಸಿ ಅಪ್ಡೇಟ್:' : 'LIVE APMC UPDATE:'}</strong>{' '}
                {language === 'kn'
                  ? `${apmcSync.recentNotification.mandiName} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ${apmcSync.recentNotification.cropName} ಬೆಲೆ ${apmcSync.recentNotification.delta >= 0 ? '+' : ''}${apmcSync.recentNotification.delta} ಬದಲಾಗಿದೆ!`
                  : `${apmcSync.recentNotification.cropName} auction at ${apmcSync.recentNotification.mandiName} updated (${apmcSync.recentNotification.delta >= 0 ? '+' : ''}₹${apmcSync.recentNotification.delta}) at ${apmcSync.recentNotification.time}.`}
              </span>
            </div>
            <button
              onClick={() => setActiveTab('mandi')}
              className="px-2.5 py-1 bg-amber-400 text-emerald-950 font-bold rounded-lg shrink-0 text-[11px] hover:bg-amber-300"
            >
              {language === 'kn' ? 'ದರ ನೋಡಿ' : 'View Rate'}
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-green-950 rounded-3xl text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-emerald-700/40 relative overflow-hidden">
          {/* Subtle background ornamentation */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('home.eyebrow', 'Live from Karnataka APMCs')}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight font-display text-balance">
              {t('home.heroTitle', 'Fair prices for every harvest. Zero middlemen.')}
            </h1>

            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed max-w-2xl">
              {t(
                'home.sub',
                'Real mandi rates, the true net after freight and cess, and buyers who are ready to bid — all in one place.'
              )}
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              <button
                onClick={() => setActiveTab('calculator')}
                className="px-3.5 sm:px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span className="truncate">{t('home.ctaCalculate', 'Work out my net')}</span>
              </button>

              <button
                onClick={() => setActiveTab('market')}
                className="px-3.5 sm:px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm backdrop-blur-sm transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="truncate">{t('home.ctaSell', 'Sell my harvest')}</span>
              </button>

              <button
                onClick={() => setActiveTab('weather')}
                className="px-3.5 sm:px-4 py-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-950 text-emerald-200 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <CloudSun className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{language === 'kn' ? selectedDistrict.kn : selectedDistrict.en} {t('nav.weather', 'Weather')}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('precision-ml');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 sm:px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <Cpu className="w-4 h-4 shrink-0" />
                <span className="truncate">{language === 'kn' ? 'AI/ML ಕೃಷಿ ಲ್ಯಾಬ್' : 'Precision AI/ML Lab'}</span>
              </button>

              <button
                onClick={onOpenInstallModal}
                className="px-3.5 sm:px-4 py-3 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 text-amber-300 border border-amber-400/30 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span className="truncate">{language === 'kn' ? 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್' : 'Install App'}</span>
              </button>
            </div>

            {/* Direct Official APMC Portal Link & Live Auto-Sync Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-emerald-700/60 mt-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                </span>
                <span className="font-semibold text-emerald-200">
                  {language === 'kn' ? 'ಅಧಿಕೃತ e-Krishi Marukatte APMC ನೇರ ಸಂಪರ್ಕ' : 'Direct Link to Official e-Krishi Marukatte APMC'}
                </span>
                {apmcSync.lastSyncTime && (
                  <span className="text-emerald-300/80 font-mono text-[11px] hidden sm:inline">
                    · {language === 'kn' ? `ಲೈವ್: ${apmcSync.lastSyncTime}` : `Live: ${apmcSync.lastSyncTime}`}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => apmcSync.syncNow()}
                  disabled={apmcSync.isSyncing}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10 active:scale-95"
                  title="Force Instant APMC Sync"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${apmcSync.isSyncing ? 'animate-spin' : ''}`} />
                  <span>
                    {apmcSync.isSyncing
                      ? t('mandi.syncing', 'Syncing...')
                      : t('mandi.liveSync', 'Live Sync')}
                  </span>
                </button>

                <a
                  href="https://vegetablemarketprice.com/market/mandya/today"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-amber-200 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                  title="Open Mandya Today Vegetable Market Rates"
                >
                  <span>{t('mandi.mandyaPortal', 'Mandya Live Rates ↗')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href="https://ekrishimarukatte.karnataka.gov.in/market/Index"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                  title="Open Official Karnataka e-Krishi Marukatte APMC Portal"
                >
                  <span>{t('mandi.officialPortal', 'Official APMC Portal ↗')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Early Warning System Banner & Pinned Weather Alert Cards Tray */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <WeatherEarlyWarningBanner
          farmerDistrictId={farmerDistrictId}
          onNavigateToWeather={(distId) => {
            if (distId) setFarmerDistrictId(distId);
            setActiveTab('weather');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSpeakText={onSpeakText}
        />
      </section>

      {/* Quick Net Calculator Teaser & District Location Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
                <Calculator className="w-4 h-4" />
                <span>Net Realisation Engine</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
                {t('home.calcTitle', 'Know your real net before the truck leaves')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {t(
                  'home.calcSub',
                  'Freight, loading and cess decide your earnings more than the board rate does.'
                )}
              </p>
            </div>

            {/* Quick District Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Your District:</span>
              <select
                value={farmerDistrictId}
                onChange={(e) => setFarmerDistrictId(e.target.value)}
                className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'kn' ? d.kn : d.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick interactive fields */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                {t('common.crop', 'Crop')}
              </label>
              <select
                value={selectedCropId}
                onChange={(e) => setSelectedCropId(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
              >
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.glyph} {language === 'kn' ? c.kn : c.en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                {t('common.quantity', 'Quantity (kg)')}
              </label>
              <input
                type="number"
                min="50"
                step="50"
                value={harvestQty}
                onChange={(e) => setHarvestQty(Math.max(50, Number(e.target.value) || 0))}
                className="w-full text-sm font-semibold font-mono tabular-nums bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
              />
            </div>

            <div className="bg-emerald-50 rounded-xl p-3.5 border border-emerald-100 flex flex-col justify-between">
              <span className="text-[11px] font-medium text-emerald-800">
                {t('calc.best', 'Best net today')}: Yeshwanthpur APMC
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-emerald-950 tabular-nums">
                  {formatCurrency(sampleNet)}
                </span>
                <span className="text-xs font-medium text-emerald-700">
                  (₹{sampleNetPerKg}/kg in hand)
                </span>
              </div>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => setActiveTab('calculator')}
                className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <span>{language === 'kn' ? 'ಎಲ್ಲಾ 23 ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಹೋಲಿಸಿ' : 'Compare all 23 Karnataka Mandis'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Year Historical Yield Forecasting & Production Estimator */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <YieldForecaster
          selectedCrop={selectedCrop}
          selectedDistrict={selectedDistrict}
          onApplyYieldToCalculator={(forecastKg) => {
            setHarvestQty(forecastKg);
            setActiveTab('calculator');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSpeakText={onSpeakText}
        />
      </section>

      {/* Visual Horizontal Timeline: Crop Growth Phases & Milestones */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CropSeasonTimeline
          selectedCrop={selectedCrop}
          selectedDistrict={selectedDistrict}
          onSpeakText={onSpeakText}
        />
      </section>

      {/* Crop Management Calendar Reminders (Fertilizer, Spray, Harvest) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CropCalendarReminders
          selectedCrop={selectedCrop}
          selectedDistrict={selectedDistrict}
          onSpeakText={onSpeakText}
        />
      </section>

      {/* Feature Grid: Cleanly Ordered Access to All Farmer Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h3 className="text-lg font-bold text-slate-900 font-display mb-4">
          {language === 'kn' ? 'ರೈತರ ಸೌಲಭ್ಯಗಳು (ಎಲ್ಲಾ ವಿಭಾಗಗಳು)' : 'Farmer Operations & Advisory'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => {
              setActiveTab('mandi');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.mandi', 'Mandi Rates')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">23 APMC + Mandya Live</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('calculator');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Calculator className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.calculate', 'Net Calculator')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Freight & cess</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('market');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Truck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.market', 'Marketplace')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Direct sell & track</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('schemes');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Landmark className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.schemes', 'Govt Schemes')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">12 Karnataka portals</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('weather');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <CloudSun className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.weather', 'Weather')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">31 Districts live</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('irrigation');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Droplet className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.irrigation', 'Smart Irrigation')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Water budget</p>
          </button>



          <button
            onClick={() => {
              setActiveTab('precision-ml');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-emerald-950 text-white border border-emerald-700 hover:border-amber-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white group-hover:text-amber-300">
              {language === 'kn' ? 'AI/ML ಕೃಷಿ ಲ್ಯಾಬ್' : 'Precision ML'}
            </h4>
            <p className="text-[11px] text-emerald-200/80 mt-0.5 line-clamp-1">
              {language === 'kn' ? 'ಬೆಳೆ, ಇಳುವರಿ, ರೋಗ' : 'Yield, Disease, Test'}
            </p>
          </button>

          <button
            onClick={() => {
              setActiveTab('waste-logs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Recycle className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.waste', 'Waste & Subsidies')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Eco points & grants</p>
          </button>

          <button
            onClick={() => {
              setActiveTab('fpo');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform backdrop-blur-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {t('nav.fpo', 'FPO Hub')}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Farmer collectives</p>
          </button>



          <button
            onClick={onOpenInstallModal}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-800 text-amber-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Smartphone className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700">
              {language === 'kn' ? 'ಮೊಬೈಲ್ ಆ್ಯಪ್' : 'Install App'}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Offline PWA mode</p>
          </button>
        </div>
      </section>

      {/* Fresh Harvest Lots Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              {t('home.market', "Today's harvest")}
            </h3>
            <p className="text-xs text-slate-500">
              {t('home.marketSub', 'Fresh lots listed by farmers this morning.')}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('market')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>{t('common.viewAll', 'View all')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {liveLots.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {liveLots.slice(0, 3).map((lot) => {
              const crop = CROPS.find((c) => c.id === lot.cropId) || CROPS[0];
              return (
                <div
                  key={lot.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{crop.glyph}</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          lot.isOrganic
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {lot.isOrganic ? t('common.organic', 'Organic') : t('common.inorganic', 'Standard')}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-base">
                      {language === 'kn' ? crop.kn : crop.en}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lot.farmerName} · {lot.placeName}
                    </p>

                    <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-[11px] text-slate-400 block">{t('market.asking', 'Asking price')}</span>
                        <span className="text-lg font-bold font-mono text-emerald-900 tabular-nums">
                          ₹{lot.askingPricePerKg}
                        </span>
                        <span className="text-xs text-slate-500"> / kg</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400 block">{t('market.qty', 'Lot size')}</span>
                        <span className="text-sm font-semibold font-mono text-slate-800 tabular-nums">
                          {lot.qtyKg} kg
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={`tel:${lot.farmerPhone.replace(/\s+/g, '')}`}
                      className="text-xs font-semibold text-slate-700 hover:text-emerald-700 flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{lot.farmerPhone}</span>
                    </a>
                    <button
                      onClick={() => setActiveTab('market')}
                      className="text-xs font-semibold px-3 py-1.5 bg-emerald-700 text-white hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      {t('nav.buy', 'Buy')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-emerald-50/50 rounded-2xl border-2 border-dashed border-emerald-200/80 p-7 sm:p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6 text-emerald-700" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-base">
                {language === 'kn' ? 'ಡೆಮೊ ಮುಕ್ತ ಸ್ವಚ್ಛ ಆರಂಭ — ಯಾವುದೇ ಹಳೆಯ ಬೆಳೆಗಳಿಲ್ಲ' : 'Zero Demo Listings — Clean Beginning'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {language === 'kn'
                  ? 'ಅಣ್ಣಾವ್ರೇ, ನಿಮ್ಮ ಜಮೀನಿನಲ್ಲಿ ಬೆಳೆದ ಮೊದಲ ತಾಜಾ ಫಸಲನ್ನು ಮಾರಾಟ ಮಾಡಲು ಇಲ್ಲಿ ನೋಂದಾಯಿಸಿ. ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ನೇರ ವ್ಯಾಪಾರ ಆರಂಭಿಸಿ!'
                  : 'List your newly harvested crop directly to verified Karnataka buyers without paying middleman brokerage.'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('market')}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{language === 'kn' ? 'ಬೆಳೆ ಮಾರಾಟ ಮಾಡಿ (ಹೊಸ ಪ್ರಕಟಣೆ)' : 'Post Produce to Sell'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Verified Karnataka Buyers Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Procurement Network</span>
              </div>
              <h3 className="text-xl font-bold font-display text-white">
                {t('home.buyers', 'Buyers near you')}
              </h3>
              <p className="text-xs text-slate-400">
                {t('home.buyersSub', 'Traders, processors and exporters who buy directly.')}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('market')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 self-start sm:self-auto"
            >
              <span>{t('common.viewAll', 'View all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INITIAL_BUYERS.slice(0, 3).map((buyer) => (
              <div
                key={buyer.id}
                className="bg-slate-800/90 rounded-xl p-4 border border-slate-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-emerald-400">{buyer.type}</span>
                    <span className="text-xs font-bold text-amber-300">★ {buyer.rating}</span>
                  </div>
                  <h4 className="font-bold text-white text-sm">{buyer.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{buyer.city}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {buyer.crops.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] bg-slate-700/80 text-slate-300 px-2 py-0.5 rounded-sm"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-300">{buyer.phone}</span>
                  <a
                    href={`tel:${buyer.phone.replace(/[^0-9]/g, '')}`}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    {t('buyers.call', 'Call')}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
