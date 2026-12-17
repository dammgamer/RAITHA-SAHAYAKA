import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  WasteLogEntry,
  WasteStats,
  MatchedSchemeItem,
  createWasteLogEntry,
  computeWasteStats,
  matchKarnatakaSchemesFromStats,
} from '../utils/wasteGamification';
import {
  Sprout,
  Trophy,
  CheckCircle2,
  Gift,
  PlusCircle,
  ExternalLink,
  Volume2,
  RefreshCw,
  Trees,
  Leaf,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface WasteLoggingGamificationProps {
  onSpeakText?: (text: string, lang?: string) => void;
  onNavigateToFPO?: () => void;
}

const WASTE_LOGS_STORAGE_KEY = 'raitha_waste_logs_v1';

const DEFAULT_SEED_LOGS: WasteLogEntry[] = [
  {
    id: 'seed-wl-1',
    wasteType: 'paddy_stubble',
    disposalMethod: 'decomposer_spray',
    quantityKg: 90,
    carbonSavedKg: 135,
    pointsEarned: 180,
    notes: 'Mandya Kharif Demo Baseline',
    farmerName: 'Karnataka Green Alliance',
    createdAt: new Date().toISOString(),
  },
];

function loadLocalLogs(): WasteLogEntry[] {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(WASTE_LOGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_SEED_LOGS;
}

function saveLocalLogs(logs: WasteLogEntry[]) {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(WASTE_LOGS_STORAGE_KEY, JSON.stringify(logs));
    }
  } catch {
    // ignore
  }
}

export const WasteLoggingGamification: React.FC<WasteLoggingGamificationProps> = ({
  onSpeakText,
  onNavigateToFPO,
}) => {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [logs, setLogs] = useState<WasteLogEntry[]>(() => loadLocalLogs());
  const [stats, setStats] = useState<WasteStats>(() => computeWasteStats(loadLocalLogs()));
  const [schemes, setSchemes] = useState<MatchedSchemeItem[]>(() =>
    matchKarnatakaSchemesFromStats(computeWasteStats(loadLocalLogs()))
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [wasteType, setWasteType] = useState<string>('paddy_stubble');
  const [disposalMethod, setDisposalMethod] = useState<string>('decomposer_spray');
  const [quantityKg, setQuantityKg] = useState<number>(250);
  const [notes, setNotes] = useState<string>('');

  const wasteTypes = [
    { id: 'paddy_stubble', labelEn: 'Paddy Stubble (Pala)', labelKn: 'ಭತ್ತದ ಹುಲ್ಲು / ಕಳೆ' },
    { id: 'sugarcane_trash', labelEn: 'Sugarcane Trash', labelKn: 'ಕಬ್ಬಿನ ಸಿಪ್ಪೆ / ಸೋಗೆ' },
    { id: 'ragi_straw', labelEn: 'Ragi Straw (Nuni)', labelKn: 'ರಾಗಿ ಹುಲ್ಲು / ನುಣಿ' },
    { id: 'banana_pseudostem', labelEn: 'Banana Pseudostem', labelKn: 'ಬಾಳೆ ದಿಂಡು / ಕಾಂಡ' },
    { id: 'vegetable_culls', labelEn: 'Fruit & Vegetable Culls', labelKn: 'ಹಣ್ಣು ತರಕಾರಿ ತ್ಯಾಜ್ಯ' },
    { id: 'animal_dung_compost', labelEn: 'Animal Dung & Farmyard Waste', labelKn: 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ತ್ಯಾಜ್ಯ' },
  ];

  const disposalMethods = [
    { id: 'decomposer_spray', labelEn: 'Pusa / Microbial Decomposer Spray (In-situ)', labelKn: 'ಜೈವಿಕ ಡಿಕಂಪೋಸರ್ ಸಿಂಪಡಣೆ' },
    { id: 'bio_compost', labelEn: 'Organic Composting Pit', labelKn: 'ಸಾವಯವ ಕಾಂಪೋಸ್ಟ್ ಗುಂಡಿ' },
    { id: 'baling_fodder', labelEn: 'Machine Baling for Animal Fodder', labelKn: 'ಯಂತ್ರದ ಮೂಲಕ ಮೇವು ಗಂಟೆ ಕಟ್ಟುವುದು' },
    { id: 'vermicompost', labelEn: 'Vermicomposting Conversion', labelKn: 'ಎರೆಹುಳು ಗೊಬ್ಬರ ತಯಾರಿಕೆ' },
    { id: 'biogas', labelEn: 'Biogas Plant Feedstock', labelKn: 'ಬಯೋಗಾಸ್ ಘಟಕಕ್ಕೆ ಬಳಕೆ' },
  ];

  const syncStatsAndSchemes = useCallback((nextLogs: WasteLogEntry[]) => {
    const computedStats = computeWasteStats(nextLogs);
    const computedSchemes = matchKarnatakaSchemesFromStats(computedStats);
    setLogs(nextLogs);
    setStats(computedStats);
    setSchemes(computedSchemes);
    saveLocalLogs(nextLogs);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const localLogs = loadLocalLogs();
      const [logsRes] = await Promise.all([fetch('/api/db/waste-logs')]);
      const logsData = await logsRes.json();

      if (logsData.success && Array.isArray(logsData.logs)) {
        const serverLogs: WasteLogEntry[] = logsData.logs;
        const map = new Map<string, WasteLogEntry>();
        for (const item of [...serverLogs, ...localLogs]) {
          const key = `${item.id}:${item.wasteType}:${item.quantityKg}`;
          if (!map.has(key)) map.set(key, item);
        }
        const merged = Array.from(map.values());
        syncStatsAndSchemes(merged);
      } else {
        syncStatsAndSchemes(localLogs);
      }
    } catch (err) {
      console.warn('Using local waste logs:', err);
      syncStatsAndSchemes(loadLocalLogs());
    } finally {
      setLoading(false);
    }
  }, [syncStatsAndSchemes]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogWaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const qty = Number(quantityKg);
    if (!Number.isFinite(qty) || qty < 10) {
      setErrorBanner(
        language === 'kn'
          ? 'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 10 ಕೆಜಿ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ.'
          : 'Please enter a valid farm waste quantity (minimum 10 kg).'
      );
      return;
    }

    try {
      setSubmitting(true);
      const farmerName = user?.name || user?.email || 'Farmer';
      const optimisticEntry = createWasteLogEntry({
        wasteType,
        disposalMethod,
        quantityKg: qty,
        notes,
        farmerName,
      });

      let savedEntry: WasteLogEntry = optimisticEntry;
      try {
        const res = await fetch('/api/db/waste-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wasteType,
            disposalMethod,
            quantityKg: qty,
            notes,
            farmerName,
          }),
        });
        const data = await res.json();
        if (data.success && data.log) {
          savedEntry = data.log;
        }
      } catch {
        // Persist smoothly via local fallback
      }

      const nextLogs = [savedEntry, ...logs];
      syncStatsAndSchemes(nextLogs);

      setSuccessToast(
        language === 'kn'
          ? `ಅಭಿನಂದನೆಗಳು! ${qty} ಕೆಜಿ ತ್ಯಾಜ್ಯ ದಾಖಲಿಸಲಾಗಿದೆ. ನಿಮಗೆ +${savedEntry.pointsEarned} ಹಸಿರು ಅಂಕಗಳು ಸಿಕ್ಕಿವೆ!`
          : `Success! ${qty} kg farm waste logged. You earned +${savedEntry.pointsEarned} eco-points & ${savedEntry.carbonSavedKg} kg CO2e saved!`
      );
      setNotes('');
      setTimeout(() => setSuccessToast(null), 6000);
    } catch (err) {
      console.error('Error logging waste:', err);
      setErrorBanner('Could not record waste entry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <Sprout className="w-4 h-4" />
            <span>{t('waste.badge', 'Karnataka Green Agri Gamification & Scheme Linkage')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display">
            {t('waste.title', 'Crop Waste Logging & Carbon Rewards')}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-200 max-w-2xl leading-relaxed">
            {t(
              'waste.sub',
              'Stop stubble burning! Convert crop residue into organic compost or microbial decomposer slurry, earn eco-points, and automatically match Karnataka government agricultural subsidies.'
            )}
          </p>

          {onSpeakText && (
            <button
              type="button"
              onClick={() => {
                const msg =
                  language === 'kn'
                    ? 'ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ಸುಡದೆ ಮಣ್ಣಿಗೆ ಮರುಬಳಕೆ ಮಾಡಿ ಪರಿಸರ ಉಳಿಸಿ. ಇಲ್ಲಿ ನಿಮ್ಮ ತ್ಯಾಜ್ಯ ದಾಖಲಿಸಿ ಸರ್ಕಾರಿ ಸಹಾಯಧನ ಮತ್ತು ಇಂಗಾಲ ಕ್ರೆಡಿಟ್ ವೋಚರ್‌ಗಳನ್ನು ಪಡೆದುಕೊಳ್ಳಿ!'
                    : `${t('waste.title')}. ${t('waste.sub')}`;
                onSpeakText(msg, language);
              }}
              className="mt-2 px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-amber-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/20 cursor-pointer w-fit"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t('waste.listen', 'Listen Audio Guide')}</span>
            </button>
          )}
        </div>
      </div>

      {successToast && (
        <div className="bg-amber-400 text-emerald-950 p-4 rounded-2xl shadow-lg border border-amber-500 font-bold text-sm flex items-center justify-between gap-3 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-900 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="bg-rose-50 text-rose-900 p-4 rounded-2xl border border-rose-200 font-semibold text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Gamification Stats Dashboard Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>{t('waste.totalPoints', 'Total Eco-Points')}</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-950" data-testid="waste-total-points">
            ⭐ {stats.totalPoints.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">
            {stats.tierName}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>{t('waste.totalRecycled', 'Total Waste Recycled')}</span>
            <Leaf className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900" data-testid="waste-total-kg">
            {stats.totalKg.toLocaleString()} kg
          </div>
          <span className="text-[11px] text-slate-500 block">
            {language === 'kn' ? 'ಸುಸ್ಥಿರ ವಿಲೇವಾರಿ' : 'In-situ / Composted'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>{t('waste.carbonSaved', 'Carbon Prevented')}</span>
            <Trees className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-teal-900" data-testid="waste-carbon-saved">
            {stats.carbonSavedKg.toLocaleString()} kg
          </div>
          <span className="text-[11px] text-teal-700 block">
            {language === 'kn' ? 'ಹಸಿರು ಮನೆ ಅನಿಲ ಕಡಿತ' : 'Greenhouse Gas Offset'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>{t('waste.matchedSchemes', 'Matched Schemes')}</span>
            <Gift className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-purple-900">
            {schemes.length} Active
          </div>
          <span className="text-[11px] text-purple-700 block">
            {language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : 'Karnataka Gov Grants'}
          </span>
        </div>
      </div>

      {/* Main Grid: Waste Logger Form & Scheme Matcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-700" />
              <span>{t('waste.formTitle', 'Log Farm Waste & Stubble')}</span>
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
              +2 pts / kg
            </span>
          </div>

          <form onSubmit={handleLogWaste} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'kn' ? 'ಬೆಳೆ ತ್ಯಾಜ್ಯದ ಪ್ರಕಾರ' : 'Crop Waste / Residue Type'}
              </label>
              <select
                value={wasteType}
                onChange={(e) => setWasteType(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {wasteTypes.map((w) => (
                  <option key={w.id} value={w.id}>
                    {language === 'kn' ? w.labelKn : w.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'kn' ? 'ವಿಲೇವಾರಿ ವಿಧಾನ' : 'Sustainable Disposal Method'}
              </label>
              <select
                value={disposalMethod}
                onChange={(e) => setDisposalMethod(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {disposalMethods.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'kn' ? d.labelKn : d.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'kn' ? 'ಪ್ರಮಾಣ (ಕೆಜಿ ಯಲ್ಲಿ)' : 'Quantity Managed (in kg)'}
              </label>
              <input
                type="number"
                min="10"
                max="50000"
                value={quantityKg}
                onChange={(e) => setQuantityKg(Number(e.target.value))}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                required
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Estimated Carbon Saved: <strong className="text-emerald-700 font-mono">{(quantityKg * 1.5).toFixed(1)} kg CO2e</strong> | Eco-Points: <strong className="text-amber-600 font-mono">+{quantityKg * 2} pts</strong>
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'kn' ? 'ವಿವರಣೆ / ಜಮೀನಿನ ಮಾಹಿತಿ (ಐಚ್ಛಿಕ)' : 'Notes / Survey Number (Optional)'}
              </label>
              <input
                type="text"
                placeholder={language === 'kn' ? 'ಉದಾ: ಸಮೀಪದ ಜಮೀನು ಸರ್ವೆ ನಂ 42' : 'e.g., Survey No 42, Organic Plot'}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('waste.submitting', 'Recording Waste...')}</span>
                </>
              ) : (
                <>
                  <Sprout className="w-4 h-4 text-amber-300" />
                  <span>{t('waste.submitBtn', 'Log Waste & Claim Eco-Points')}</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900 font-display">
                {t('waste.schemesTitle', 'Matched Karnataka Government Subsidies')}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ಪರಿಸರ ಸ್ನೇಹಿ ತ್ಯಾಜ್ಯ ಮರುಬಳಕೆ ಅಂಕಗಳ ಆಧಾರದ ಮೇಲೆ ಅರ್ಹವಾದ ಕೃಷಿ ಇಲಾಖೆ ಯೋಜನೆಗಳು.'
                  : 'Automatically matched based on your sustainable waste logging milestones and eco-points.'}
              </p>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 cursor-pointer"
              title="Refresh Schemes"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-4">
            {schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                      {scheme.department}
                    </span>
                    <h4 className="font-bold text-slate-900 text-base mt-1 font-display">
                      {language === 'kn' ? scheme.titleKn : scheme.titleEn}
                    </h4>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-xl self-start sm:self-auto ${
                      scheme.eligibilityStatus.includes('Eligible') || scheme.eligibilityStatus.includes('Ready')
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    ✓ {scheme.eligibilityStatus}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {scheme.description}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Gift className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-bold text-slate-900">{scheme.subsidyAmount}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {scheme.id === 'carbon_credit_voucher' && onNavigateToFPO ? (
                      <button
                        onClick={onNavigateToFPO}
                        className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <span>{language === 'kn' ? 'FPO ಹಬ್‌ನಲ್ಲಿ ಬಳಸಿ' : 'Redeem at FPO Hub'}</span>
                      </button>
                    ) : (
                      <a
                        href={scheme.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <span>{language === 'kn' ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ↗' : 'Apply on Portal ↗'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Waste Logs History Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 font-display">
            {t('waste.historyTitle', 'Your Waste Logging History')}
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            {logs.length} {language === 'kn' ? 'ದಾಖಲೆಗಳು' : 'Records'}
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            {language === 'kn'
              ? 'ಯಾವುದೇ ತ್ಯಾಜ್ಯ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಮೇಲಿನ ಫಾರ್ಮ್ ಬಳಸಿ ದಾಖಲಿಸಿ.'
              : 'No waste logs found yet. Use the form above to log your first farm residue management.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Waste Type (ತ್ಯಾಜ್ಯ)</th>
                  <th className="py-3 px-3">Disposal Method (ವಿಧಾನ)</th>
                  <th className="py-3 px-3">Quantity (ಪ್ರಮಾಣ)</th>
                  <th className="py-3 px-3">Carbon Saved (CO2e)</th>
                  <th className="py-3 px-4 text-right">Points Earned (ಅಂಕಗಳು)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-900 font-bold capitalize">
                      {log.wasteType.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3 text-slate-600 capitalize">
                      {log.disposalMethod.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-900">
                      {log.quantityKg} kg
                    </td>
                    <td className="py-3 px-3 font-mono text-teal-700">
                      +{log.carbonSavedKg} kg
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-600">
                      ⭐ +{log.pointsEarned} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
