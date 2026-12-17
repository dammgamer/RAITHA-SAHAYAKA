import React, { useState, useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CROPS, MANDIS, Crop, Mandi } from '../data/raithaData';
import {
  Search,
  TrendingUp,
  ArrowUpDown,
  Calculator,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  ShoppingBag,
  Bell,
  Volume2,
  BarChart3,
  Layers,
  LayoutGrid,
  List,
  ArrowDown,
  ArrowUp,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Radio,
  CheckCircle2,
  Download,
  FileText
} from 'lucide-react';
import { useApmcLiveSync } from '../hooks/useApmcLiveSync';
import { exportMarketRatesPdf } from '../utils/pdfExporter';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface MandiDeskProps {
  selectedCropId?: string;
  farmerDistrictId?: string;
  onSelectCropForCalc: (cropId: string) => void;
  onSellCropNow?: (cropId: string) => void;
  onOpenAlertForCrop?: (cropId: string, mandiId: string) => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

// Custom Tooltip for Recharts Price & Volume Composed Chart
const CustomPriceTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-emerald-500/30 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 min-w-[190px]">
        <div className="font-semibold text-slate-200 border-b border-slate-800 pb-1 flex items-center justify-between">
          <span>{data.fullDate}</span>
          <span className="text-[10px] text-amber-300 font-mono">Day {data.dayIndex + 1}/30</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-emerald-300 font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Modal Price:
          </span>
          <span className="font-mono font-bold text-white text-sm">₹{data.modalPrice}/kg</span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>Traded Range:</span>
          <span className="font-mono text-slate-300">₹{data.minPrice} – ₹{data.maxPrice}</span>
        </div>
        <div className="flex items-center justify-between gap-4 text-amber-300/90 pt-1 border-t border-slate-800/80">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-amber-400" />
            Mandi Arrival:
          </span>
          <span className="font-mono font-bold text-amber-300">{data.arrivalQuintals} qtl</span>
        </div>
      </div>
    );
  }
  return null;
};

export const MandiDesk: React.FC<MandiDeskProps> = ({
  selectedCropId,
  farmerDistrictId,
  onSelectCropForCalc,
  onSellCropNow,
  onOpenAlertForCrop,
  onSpeakText,
}) => {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  
  // Initialize mandi based on farmer's district if matching mandi exists
  const [selectedMandiId, setSelectedMandiId] = useState<string>(() => {
    if (farmerDistrictId) {
      const match = MANDIS.find((m) => m.districtId === farmerDistrictId);
      if (match) return match.id;
    }
    return 'yeshwanthpur';
  });

  const [selectedTrendCropId, setSelectedTrendCropId] = useState<string>(
    selectedCropId || 'tomato'
  );

  const [timeframe, setTimeframe] = useState<'7' | '15' | '30'>('30');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [sortBy, setSortBy] = useState<'default' | 'price_desc' | 'price_asc' | 'name'>('default');

  // Real-time APMC direct gateway sync hook
  const apmcSync = useApmcLiveSync(15000);

  const groups = [
    'All',
    'Vegetables',
    'Cereals & Millets',
    'Pulses',
    'Commercial & Oilseeds',
    'Plantation & Spices',
    'Fruits',
    'Flowers',
  ];

  const activeMandi = MANDIS.find((m) => m.id === selectedMandiId) || MANDIS[0];

  // Helper to compute live rate with direct APMC server adjustment
  const getLiveCropRate = (crop: Crop) => {
    const liveDelta = apmcSync.data?.adjustments[crop.id]?.delta || 0;
    const baseRate = crop.base * activeMandi.priceModifier;
    return Math.max(5, Math.round(baseRate + liveDelta));
  };

  const filteredCrops = useMemo(() => {
    let list = CROPS.filter((crop) => {
      const matchesGroup = selectedGroup === 'All' || crop.group === selectedGroup;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        crop.en.toLowerCase().includes(q) ||
        crop.kn.includes(q) ||
        (crop.variety && crop.variety.toLowerCase().includes(q));
      return matchesGroup && matchesSearch;
    });

    if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => getLiveCropRate(b) - getLiveCropRate(a));
    } else if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => getLiveCropRate(a) - getLiveCropRate(b));
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.en.localeCompare(b.en));
    }
    return list;
  }, [selectedGroup, searchQuery, sortBy, activeMandi.priceModifier, apmcSync.data]);

  const activeTrendCrop = CROPS.find((c) => c.id === selectedTrendCropId) || CROPS[0];

  // 30-Day Chronological Historical Price & Arrival Volume Series
  const thirtyDayHistory = useMemo(() => {
    const result = [];
    const baseRate = activeTrendCrop.base * activeMandi.priceModifier;

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const dateStr = d.toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', {
        month: 'short',
        day: 'numeric',
      });
      const fullDateStr = d.toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', {
        month: 'short',
        day: 'numeric',
        weekday: 'short',
      });

      // Realistic agricultural multi-day wave cycle + day-of-week arrival surges
      const cycleWave = Math.sin((29 - i) * 0.42) * 0.08;
      const microJitter = Math.cos((29 - i) * 1.25) * 0.035;
      const upwardMomentum = (29 - i) * 0.0025;
      const multiplier = 0.93 + cycleWave + microJitter + upwardMomentum;

      const modalPrice = Math.max(8, Math.round(baseRate * multiplier));
      const minPrice = Math.round(modalPrice * 0.91);
      const maxPrice = Math.round(modalPrice * 1.11);

      // Arrival volume in quintals (inversely correlated with price spikes)
      const baseArrival = 310;
      const arrivalQuintals = Math.max(
        95,
        Math.round(baseArrival - cycleWave * 420 + Math.sin(i * 1.1) * 75)
      );

      result.push({
        dayIndex: 29 - i,
        date: i === 0 ? (language === 'kn' ? 'ಇಂದು' : 'Today') : dateStr,
        fullDate: fullDateStr,
        modalPrice,
        minPrice,
        maxPrice,
        arrivalQuintals,
      });
    }
    return result;
  }, [activeTrendCrop, activeMandi, language]);

  // Sliced data based on timeframe selection
  const chartData = useMemo(() => {
    const count = Number(timeframe);
    return thirtyDayHistory.slice(-count);
  }, [thirtyDayHistory, timeframe]);

  // Statistics for summary strip
  const latestPoint = chartData[chartData.length - 1];
  const firstPoint = chartData[0];
  const previousPoint = chartData[chartData.length - 2] || firstPoint;
  const dayChange = latestPoint.modalPrice - previousPoint.modalPrice;
  const periodChangePct = Number(
    (((latestPoint.modalPrice - firstPoint.modalPrice) / firstPoint.modalPrice) * 100).toFixed(1)
  );
  const minPrice = Math.min(...chartData.map((d) => d.minPrice));
  const maxPrice = Math.max(...chartData.map((d) => d.maxPrice));
  const avgPrice = Math.round(
    chartData.reduce((sum, d) => sum + d.modalPrice, 0) / chartData.length
  );
  const totalArrivals = chartData.reduce((sum, d) => sum + d.arrivalQuintals, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Karnataka APMC Daily Trading Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
            {t('home.rates', 'Today at the mandi')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t('home.ratesSub', 'Rates per kg, updated through the day.')}
          </p>
        </div>

        {/* Mandi Yard Selector & Export Market Rates PDF */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            {t('common.mandi', 'Mandi')}:
          </span>
          <select
            value={selectedMandiId}
            onChange={(e) => setSelectedMandiId(e.target.value)}
            className="text-xs sm:text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 shadow-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          >
            {MANDIS.map((m) => (
              <option key={m.id} value={m.id}>
                {language === 'kn' ? m.nameKn : m.nameEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const pdfRows = filteredCrops.map((crop) => {
                const liveDelta = apmcSync.data?.adjustments[crop.id]?.delta || 0;
                const modalRateKg = Math.max(5, Math.round(crop.base * activeMandi.priceModifier) + liveDelta);
                const minRateKg = Math.round(modalRateKg * 0.88);
                const maxRateKg = Math.round(modalRateKg * 1.16);
                return {
                  crop,
                  modalRateKg,
                  modalRateQtl: modalRateKg * 100,
                  minRateKg,
                  maxRateKg,
                  minRateQtl: minRateKg * 100,
                  maxRateQtl: maxRateKg * 100,
                  liveDelta,
                };
              });

              exportMarketRatesPdf({
                mandi: activeMandi,
                rows: pdfRows,
                selectedCategory: selectedGroup,
                searchQuery,
                lastSyncTime: apmcSync.lastSyncTime,
                trendSummary: {
                  cropNameEn: activeTrendCrop.en,
                  timeframe,
                  avgPrice,
                  minPrice,
                  maxPrice,
                  totalArrivals,
                },
              });
            }}
            className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer border border-emerald-700/60"
            title="Download full market rate table as offline PDF"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>{language === 'kn' ? 'ದರ ಪಟ್ಟಿ PDF' : 'Export Rates PDF'}</span>
          </button>
        </div>
      </div>

      {/* Real-time APMC Live Gateway & Direct Official Portal Link */}
      <div className="bg-emerald-950 text-white p-4 sm:p-5 rounded-3xl border border-emerald-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3.5 w-3.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400"></span>
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-white text-sm sm:text-base">
                {language === 'kn' ? 'KSAMB & ಆಗ್ಮಾರ್ಕ್‌ನೆಟ್ ಎಪಿಎಂಸಿ ನೇರ ಸಂಪರ್ಕ' : 'Connected to Official KSAMB & Agmarknet APMC Gateway'}
              </span>
              <span className="text-[10px] bg-emerald-800/90 text-amber-300 font-mono px-2 py-0.5 rounded-full border border-emerald-700 uppercase font-semibold">
                ● {apmcSync.data?.marketSession || 'LIVE TRADING'}
              </span>
            </div>
            <p className="text-xs text-emerald-300/80 mt-1">
              {language === 'kn'
                ? `ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ದರ ಬದಲಾದಾಗ ಈ ಆ್ಯಪ್‌ನಲ್ಲಿ ತಕ್ಷಣ ದರ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ (ಕೊನೆಯ ಸಿಂಕ್: ${apmcSync.lastSyncTime || 'ಈಗಷ್ಟೇ'})`
                : `Live bids & modal rates synchronize automatically as auction changes at the mandi (Last sync: ${apmcSync.lastSyncTime || 'Just now'})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end flex-wrap">
          <button
            onClick={apmcSync.syncNow}
            disabled={apmcSync.isSyncing}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10 active:scale-95"
            title="Instant Live APMC Sync"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${apmcSync.isSyncing ? 'animate-spin' : ''}`} />
            <span>
              {apmcSync.isSyncing
                ? (language === 'kn' ? 'ಸಿಂಕ್ ಆಗುತ್ತಿದೆ...' : 'Syncing...')
                : (language === 'kn' ? 'ಲೈವ್ ಸಿಂಕ್' : 'Live Sync')}
            </span>
          </button>

          <a
            href="https://www.ksamb.karnataka.gov.in/DailyRates.aspx"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer active:scale-95"
            title="Open Official Karnataka State Agricultural Marketing Board Daily Rates"
          >
            <span>{language === 'kn' ? 'ಅಧಿಕೃತ KSAMB ಪೋರ್ಟಲ್ ↗' : 'Official APMC Portal ↗'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Live auction change notification */}
      {apmcSync.recentNotification && (
        <div className="bg-amber-400 text-emerald-950 p-3.5 rounded-2xl shadow-lg border border-amber-500 font-medium text-xs flex items-center justify-between gap-3 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-900 animate-pulse shrink-0" />
            <span>
              <strong>{language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ನವೀಕರಣ:' : 'MARKET UPDATE:'}</strong>{' '}
              {language === 'kn'
                ? `${apmcSync.recentNotification.mandiName} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ${apmcSync.recentNotification.cropName} ಬೆಲೆ ${apmcSync.recentNotification.delta >= 0 ? '+' : ''}${apmcSync.recentNotification.delta} ನವೀಕರಣಗೊಂಡಿದೆ!`
                : `${apmcSync.recentNotification.cropName} rate at ${apmcSync.recentNotification.mandiName} just updated (${apmcSync.recentNotification.delta >= 0 ? '+' : ''}₹${apmcSync.recentNotification.delta}) at ${apmcSync.recentNotification.time}.`}
            </span>
          </div>
          <span className="text-[11px] font-mono bg-emerald-900 text-amber-300 px-2 py-0.5 rounded-md font-bold shrink-0">
            {apmcSync.recentNotification.time}
          </span>
        </div>
      )}

      {/* 30-Day Recharts Price Trend & Arrival Volume Card */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Top Bar: Active Crop, Price, and Timeframe Selectors */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-4 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300 mb-1">
                <span>{timeframe}-Day APMC Trend & Arrivals</span>
                <span>·</span>
                <span>{activeMandi.nameEn}</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-bold font-display">
                  {activeTrendCrop.glyph} {language === 'kn' ? activeTrendCrop.kn : activeTrendCrop.en}
                </span>
                <span className="text-3xl sm:text-4xl font-bold font-mono text-white tabular-nums">
                  ₹{latestPoint.modalPrice}
                </span>
                <span className="text-xs text-slate-300">/ kg</span>
                <span
                  className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md ${
                    dayChange >= 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {dayChange >= 0 ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                  {dayChange >= 0 ? `+₹${dayChange}` : `-₹${Math.abs(dayChange)}`} 24h
                </span>

                <span className="text-xs text-slate-400 font-mono">
                  ({periodChangePct >= 0 ? `+${periodChangePct}%` : `${periodChangePct}%`} over {timeframe}d)
                </span>

                {onSpeakText && (
                  <button
                    onClick={() => {
                      const knText = `ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ${activeMandi.nameKn} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ನಿಮ್ಮ ${activeTrendCrop.kn} ಬೆಳೆಗೆ ಇಂದಿನ ಧಾರಣೆ ಪ್ರತಿ ಕೆಜಿಗೆ ${latestPoint.modalPrice} ರೂಪಾಯಿ ಇದೆ. ಕಳೆದ ${timeframe} ದಿನಗಳಲ್ಲಿ ಸರಾಸರಿ ದರ ${avgPrice} ರೂಪಾಯಿ ಇತ್ತು. ಕನಿಷ್ಠ ${minPrice} ರೂಪಾಯಿಯಿಂದ ಗರಿಷ್ಠ ${maxPrice} ರೂಪಾಯಿವರೆಗೆ ಧಾರಣೆ ದಾಖಲಾಗಿದೆ. ಮಾರುಕಟ್ಟೆಗೆ ಇವತ್ತು ಸುಮಾರು ${latestPoint.arrivalQuintals} ಕ್ವಿಂಟಾಲ್ ಆವಕ ಬಂದಿದೆ.`;
                      const enText = `Namaskara Annavre! At ${activeMandi.nameEn}, ${activeTrendCrop.en} modal rate today is ${latestPoint.modalPrice} rupees per kg. Over the past ${timeframe} days, the average rate was ${avgPrice} rupees with market arrivals at ${latestPoint.arrivalQuintals} quintals today.`;
                      onSpeakText(language === 'kn' ? knText : enText, language === 'kn' ? 'kn' : 'en');
                    }}
                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/10"
                    title="Listen in Kannada"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{language === 'kn' ? 'ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ' : 'Listen'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Timeframe & Crop Selectors */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {/* Timeframe Buttons */}
              <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60">
                {(['7', '15', '30'] as const).map((days) => (
                  <button
                    key={days}
                    onClick={() => setTimeframe(days)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                      timeframe === days
                        ? 'bg-amber-400 text-emerald-950 shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {days}D
                  </button>
                ))}
              </div>

              {/* Crop Switcher */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-[340px] scrollbar-none">
                {CROPS.slice(0, 6).map((crop) => (
                  <button
                    key={crop.id}
                    onClick={() => setSelectedTrendCropId(crop.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedTrendCropId === crop.id
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {crop.glyph} {language === 'kn' ? crop.kn : crop.en}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recharts ComposedChart Canvas */}
          <div className="w-full h-72 sm:h-80 select-none">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 15, right: 12, left: -15, bottom: 0 }}
              >
                <defs>
                  {/* Modal Price Line Gradient */}
                  <linearGradient id="modalPriceLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>

                  {/* Volatility Spread Area Fill */}
                  <linearGradient id="spreadAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#047857" stopOpacity={0.04} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#334155" strokeDasharray="3 3" opacity={0.35} />

                <XAxis
                  dataKey="date"
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                />

                {/* Left Y Axis: Price */}
                <YAxis
                  yAxisId="price"
                  orientation="left"
                  stroke="#34d399"
                  domain={['dataMin - 3', 'dataMax + 3']}
                  unit="₹"
                  tick={{ fill: '#6ee7b7', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />

                {/* Right Y Axis: Market Arrival Volume */}
                <YAxis
                  yAxisId="volume"
                  orientation="right"
                  stroke="#f59e0b"
                  domain={[0, 'dataMax * 3']}
                  unit=" q"
                  tick={{ fill: '#fcd34d', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip content={<CustomPriceTooltip />} />

                {/* Arrival Volume Bars */}
                <Bar
                  yAxisId="volume"
                  dataKey="arrivalQuintals"
                  name="Arrivals (Quintals)"
                  fill="#f59e0b"
                  opacity={0.3}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={16}
                />

                {/* Min-Max Volatility Band Area */}
                <Area
                  yAxisId="price"
                  type="monotone"
                  dataKey="maxPrice"
                  name="Max Price"
                  stroke="#34d399"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  fill="url(#spreadAreaGrad)"
                />

                {/* Primary Daily Modal Price Line */}
                <Line
                  yAxisId="price"
                  type="monotone"
                  dataKey="modalPrice"
                  name="Modal Price"
                  stroke="url(#modalPriceLine)"
                  strokeWidth={3}
                  dot={{ r: 3, fill: '#34d399', stroke: '#064e3b', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#fbbf24', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Legend & Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 text-xs">
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-slate-400 block text-[10px]">
                {timeframe}D Average Rate
              </span>
              <span className="font-mono font-bold text-white text-sm">
                ₹{avgPrice}/kg
              </span>
            </div>

            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-slate-400 block text-[10px]">
                {timeframe}D Traded Range
              </span>
              <span className="font-mono font-bold text-emerald-300 text-sm">
                ₹{minPrice} – ₹{maxPrice}
              </span>
            </div>

            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-slate-400 block text-[10px]">
                Total Market Arrivals
              </span>
              <span className="font-mono font-bold text-amber-300 text-sm">
                {totalArrivals.toLocaleString()} qtl
              </span>
            </div>

            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-slate-400 block text-[10px]">
                Net Price Momentum
              </span>
              <span
                className={`font-mono font-bold text-sm ${
                  periodChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {periodChangePct >= 0 ? `+${periodChangePct}%` : `${periodChangePct}%`}
              </span>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-2">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-slate-300">Modal Price Line</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-400/60" />
                <span className="text-slate-300">Arrivals (Quintals)</span>
              </span>
              <span className="hidden sm:flex items-center gap-1.5">
                <span className="w-4 h-2 rounded-xs bg-emerald-500/20 border border-emerald-500/40" />
                <span className="text-slate-300">Min-Max Band</span>
              </span>
            </div>

            <div className="flex items-center gap-2 mt-3 sm:mt-0 flex-wrap">
              <button
                onClick={() => onSelectCropForCalc(activeTrendCrop.id)}
                className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 text-xs bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Calculate Net Realisation</span>
              </button>
              {onOpenAlertForCrop && (
                <button
                  onClick={() => onOpenAlertForCrop(activeTrendCrop.id, activeMandi.id)}
                  className="bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-bold flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-amber-400/30 transition-colors"
                  title={`Set price alert for ${activeTrendCrop.en}`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Set Alert</span>
                </button>
              )}
              {onSellCropNow && (
                <button
                  onClick={() => onSellCropNow(activeTrendCrop.id)}
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg shadow-sm transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? 'ಈ ಬೆಳೆ ಮಾರಿ' : `Sell ${activeTrendCrop.en} Now`}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>


      {/* Filter, Search, Sort and View Mode Controls */}
      <div className="space-y-3">
        {/* Category Tabs with Crop Counts */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl overflow-x-auto scrollbar-none shadow-inner">
          {groups.map((grp) => {
            const count = grp === 'All' ? CROPS.length : CROPS.filter((c) => c.group === grp).length;
            const isSelected = selectedGroup === grp;
            return (
              <button
                key={grp}
                onClick={() => setSelectedGroup(grp)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-800 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span>{grp === 'All' ? (language === 'kn' ? 'ಎಲ್ಲಾ ಬೆಳೆಗಳು' : 'All Crops') : grp}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-emerald-950 text-amber-300' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Sort and Grid/Table Switcher Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                language === 'kn'
                  ? `90+ ಬೆಳೆಗಳಲ್ಲಿ ಹುಡುಕಿ (ಉದಾ: ಟೊಮೆಟೊ, ರಾಗಿ, ಈರುಳ್ಳಿ, ಅಡಿಕೆ)...`
                  : `Search 90+ crops (e.g. Tomato, Ragi, Onion, Arecanut)...`
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-700 focus:outline-hidden"
            >
              <option value="default">{language === 'kn' ? 'ಕ್ರಮಬದ್ಧ (Default)' : 'Default Order'}</option>
              <option value="price_desc">{language === 'kn' ? 'ಹೆಚ್ಚು ದರ ಮೊದಲು (₹ High to Low)' : 'Price: High to Low'}</option>
              <option value="price_asc">{language === 'kn' ? 'ಕಡಿಮೆ ದರ ಮೊದಲು (₹ Low to High)' : 'Price: Low to High'}</option>
              <option value="name">{language === 'kn' ? 'ಹೆಸರಿನ ಪ್ರಕಾರ (A-Z)' : 'Crop Name (A-Z)'}</option>
            </select>

            {/* Export Filtered Table PDF */}
            <button
              type="button"
              onClick={() => {
                const pdfRows = filteredCrops.map((crop) => {
                  const liveDelta = apmcSync.data?.adjustments[crop.id]?.delta || 0;
                  const modalRateKg = Math.max(5, Math.round(crop.base * activeMandi.priceModifier) + liveDelta);
                  const minRateKg = Math.round(modalRateKg * 0.88);
                  const maxRateKg = Math.round(modalRateKg * 1.16);
                  return {
                    crop,
                    modalRateKg,
                    modalRateQtl: modalRateKg * 100,
                    minRateKg,
                    maxRateKg,
                    minRateQtl: minRateKg * 100,
                    maxRateQtl: maxRateKg * 100,
                    liveDelta,
                  };
                });

                exportMarketRatesPdf({
                  mandi: activeMandi,
                  rows: pdfRows,
                  selectedCategory: selectedGroup,
                  searchQuery,
                  lastSyncTime: apmcSync.lastSyncTime,
                  trendSummary: {
                    cropNameEn: activeTrendCrop.en,
                    timeframe,
                    avgPrice,
                    minPrice,
                    maxPrice,
                    totalArrivals,
                  },
                });
              }}
              className="px-3 py-2 bg-amber-400 hover:bg-amber-300 active:scale-95 text-emerald-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              title="Export current filtered crop rates table to PDF for offline reference"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'PDF ಡೌನ್‌ಲೋಡ್' : 'PDF Table'}</span>
            </button>

            {/* View Mode Toggle (Grid vs Table) */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Farmer Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Header Info Banner */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span>
          {language === 'kn' ? (
            <>
              <strong>{activeMandi.nameKn}</strong> ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಒಟ್ಟು <strong>{filteredCrops.length}</strong> ಬೆಳೆಗಳು
            </>
          ) : (
            <>
              Showing <strong>{filteredCrops.length}</strong> crops in <strong>{activeMandi.nameEn}</strong>
            </>
          )}
        </span>
        <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
          {language === 'kn' ? 'ಕ್ವಿಂಟಾಲ್ (100 ಕೆಜಿ) ಮತ್ತು ಪ್ರತಿ ಕೆಜಿ ದರ' : 'Quintal (100kg) & Per-Kg Rates'}
        </span>
      </div>

      {/* APMC Rates: Table View */}
      {viewMode === 'table' && filteredCrops.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Crop (ಬೆಳೆ & ತಳಿ)</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Modal Rate (ಸರಾಸರಿ ದರ)</th>
                  <th className="py-3 px-3">Traded Range (ಕನಿಷ್ಠ - ಗರಿಷ್ಠ)</th>
                  <th className="py-3 px-4 text-right">Actions (ಕ್ರಮಗಳು)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCrops.map((crop) => {
                  const liveDelta = apmcSync.data?.adjustments[crop.id]?.delta || 0;
                  const modalRate = Math.max(5, Math.round(crop.base * activeMandi.priceModifier) + liveDelta);
                  const minRate = Math.round(modalRate * 0.88);
                  const maxRate = Math.round(modalRate * 1.16);
                  const modalQuintal = modalRate * 100;
                  const isLiveUpdated = apmcSync.recentlyUpdatedCropId === crop.id;

                  return (
                    <tr key={crop.id} className={`hover:bg-emerald-50/40 transition-colors ${isLiveUpdated ? 'bg-emerald-100/40 ring-1 ring-emerald-400' : ''}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl shrink-0">{crop.glyph}</span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900 block text-sm">
                                {language === 'kn' ? crop.kn : crop.en}
                              </span>
                              {isLiveUpdated && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-full animate-pulse">
                                  <Radio className="w-2.5 h-2.5 text-emerald-600" />
                                  Live
                                </span>
                              )}
                              {liveDelta !== 0 && (
                                <span className={`text-[10px] font-mono font-bold ${liveDelta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  ({liveDelta > 0 ? `+₹${liveDelta}` : `-₹${Math.abs(liveDelta)}`})
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block">
                              {language === 'kn' ? crop.en : crop.kn}
                              {crop.variety ? ` · ${crop.variety}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {crop.group}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="space-y-0.5">
                          <span className="font-mono font-bold text-emerald-950 text-sm block">
                            ₹{modalQuintal.toLocaleString()}{' '}
                            <span className="text-[10px] font-normal text-slate-500">/ ಕ್ವಿಂಟಾಲ್</span>
                          </span>
                          <span className="text-[11px] font-mono font-semibold text-emerald-700 block">
                            (₹{modalRate}/kg)
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-slate-600">
                        <span className="block text-xs">
                          ₹{(minRate * 100).toLocaleString()} – ₹{(maxRate * 100).toLocaleString()}/qtl
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          (₹{minRate} – ₹{maxRate}/kg)
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {onSpeakText && (
                            <button
                              type="button"
                              onClick={() => {
                                const knText = `ಆಯ್ತು ಗೌಡ್ರೇ! ${activeMandi.nameKn} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ${crop.kn} ಬೆಳೆಗೆ ಇಂದಿನ ಸರಾಸರಿ ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ${modalQuintal} ರೂಪಾಯಿ, ಅಂದರೆ ಪ್ರತಿ ಕೆಜಿಗೆ ${modalRate} ರೂಪಾಯಿ ಇದೆ ಅಣ್ಣಾವ್ರೇ!`;
                                const enText = `For ${crop.en} at ${activeMandi.nameEn}, modal auction rate is ${modalQuintal} rupees per quintal, or ${modalRate} rupees per kg.`;
                                onSpeakText(language === 'kn' ? knText : enText, language === 'kn' ? 'kn' : 'en');
                              }}
                              className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
                              title="Listen to price"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedTrendCropId(crop.id)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            title="View 30-Day Trend Chart"
                          >
                            Chart
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectCropForCalc(crop.id)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-emerald-100 text-slate-800 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            title="Calculate Net Return"
                          >
                            Net
                          </button>

                          {onSellCropNow && (
                            <button
                              type="button"
                              onClick={() => onSellCropNow(crop.id)}
                              className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-bold rounded-lg text-xs transition-colors cursor-pointer shadow-2xs"
                              title="Sell Harvest"
                            >
                              {language === 'kn' ? 'ಮಾರಿ' : 'Sell'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* APMC Rates Grid View (Default) */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCrops.map((crop) => {
            const liveDelta = apmcSync.data?.adjustments[crop.id]?.delta || 0;
            const modalRate = Math.max(5, Math.round(crop.base * activeMandi.priceModifier) + liveDelta);
            const minRate = Math.round(modalRate * 0.88);
            const maxRate = Math.round(modalRate * 1.16);
            const modalQuintal = modalRate * 100;
            const isLiveUpdated = apmcSync.recentlyUpdatedCropId === crop.id;

            return (
              <div
                key={crop.id}
                className={`bg-white rounded-2xl border p-5 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between ${
                  isLiveUpdated ? 'border-emerald-500 ring-2 ring-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl shrink-0">{crop.glyph}</span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-base leading-tight">
                            {language === 'kn' ? crop.kn : crop.en}
                          </h3>
                          {isLiveUpdated && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-full animate-pulse">
                              <Radio className="w-2.5 h-2.5 text-emerald-600" />
                              Live Update
                            </span>
                          )}
                          {liveDelta !== 0 && (
                            <span className={`text-[10px] font-mono font-bold ${liveDelta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              ({liveDelta > 0 ? `+₹${liveDelta}` : `-₹${Math.abs(liveDelta)}`})
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium block">
                          {language === 'kn' ? crop.en : crop.kn}
                          {crop.variety ? ` · ${crop.variety}` : ''}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                      {crop.group}
                    </span>
                  </div>

                  {/* Dual Quintal and Per-Kg Price Box */}
                  <div className="mt-2 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-xl p-3.5 border border-slate-200/80 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-[11px] text-slate-500 font-medium block">
                          Modal Price (ಕ್ವಿಂಟಾಲ್ ದರ)
                        </span>
                        <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-950 tabular-nums">
                          ₹{modalQuintal.toLocaleString()}
                          <span className="text-xs font-normal text-slate-500 font-sans"> / qtl</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Per Kg</span>
                        <span className="text-base font-bold font-mono text-emerald-700 tabular-nums">
                          ₹{modalRate}/kg
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-200/60 font-mono tabular-nums">
                      <span>Min: ₹{(minRate * 100).toLocaleString()}/qtl (₹{minRate})</span>
                      <span>Max: ₹{(maxRate * 100).toLocaleString()}/qtl (₹{maxRate})</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedTrendCropId(crop.id)}
                    className="text-xs text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>30D Trend</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {onSpeakText && (
                      <button
                        type="button"
                        onClick={() => {
                          const knText = `ಆಯ್ತು ಗೌಡ್ರೇ! ${activeMandi.nameKn} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ${crop.kn} ಬೆಳೆಗೆ ಇಂದಿನ ಸರಾಸರಿ ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ${modalQuintal} ರೂಪಾಯಿ, ಅಂದರೆ ಪ್ರತಿ ಕೆಜಿಗೆ ${modalRate} ರೂಪಾಯಿ ಇದೆ. ಕನಿಷ್ಠ ${minRate} ರೂಪಾಯಿ ಮತ್ತು ಗರಿಷ್ಠ ${maxRate} ರೂಪಾಯಿ ದಾಖಲಾಗಿದೆ ಅಣ್ಣಾವ್ರೇ!`;
                          const enText = `For ${crop.en} at ${activeMandi.nameEn}, modal price is ${modalQuintal} rupees per quintal, or ${modalRate} rupees per kg.`;
                          onSpeakText(language === 'kn' ? knText : enText, language === 'kn' ? 'kn' : 'en');
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-900 text-slate-600 rounded-lg transition-colors cursor-pointer"
                        title={language === 'kn' ? 'ದರವನ್ನು ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ' : 'Listen to this rate'}
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                      </button>
                    )}

                    {onOpenAlertForCrop && (
                      <button
                        type="button"
                        onClick={() => onOpenAlertForCrop(crop.id, activeMandi.id)}
                        className="p-1.5 bg-slate-100 hover:bg-amber-100 hover:text-amber-800 text-slate-600 rounded-lg transition-colors cursor-pointer"
                        title={language === 'kn' ? 'ದರ ಅಲರ್ಟ್ ನಿಗದಿಪಡಿಸಿ' : 'Set price alert'}
                      >
                        <Bell className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectCropForCalc(crop.id)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Calculate net in hand"
                    >
                      <Calculator className="w-3.5 h-3.5 text-slate-500" />
                      <span>Net</span>
                    </button>

                    {onSellCropNow && (
                      <button
                        type="button"
                        onClick={() => onSellCropNow(crop.id)}
                        className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-bold rounded-lg text-xs flex items-center gap-1 shadow-xs transition-colors cursor-pointer active:scale-95"
                        title="Sell this harvest directly"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{language === 'kn' ? 'ಈಗ ಮಾರಿ' : 'Sell Now'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredCrops.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-600 font-medium">{t('common.notFound', 'No crops found')}</p>
        </div>
      )}
    </div>
  );
};
