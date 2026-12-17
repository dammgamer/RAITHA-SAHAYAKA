import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CROPS, MANDIS, Crop, Mandi } from '../data/raithaData';
import { PriceAlert } from '../hooks/usePriceAlerts';
import {
  Bell,
  BellRing,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  ShieldCheck,
  Smartphone,
  ExternalLink,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Play
} from 'lucide-react';

interface PriceAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCropId?: string;
  initialMandiId?: string;
  alerts: PriceAlert[];
  onAddAlert: (newAlert: Omit<PriceAlert, 'id' | 'createdAt' | 'status' | 'lastTriggeredAt'>) => void;
  onRemoveAlert: (alertId: string) => void;
  onToggleActive: (alertId: string) => void;
  onResetTriggered: (alertId: string) => void;
  onTestTrigger: () => void;
  permission: NotificationPermission;
  onRequestPermission: () => Promise<boolean>;
  onNavigateToMandi?: () => void;
  onNavigateToMarket?: (cropId: string) => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  isOpen,
  onClose,
  initialCropId,
  initialMandiId,
  alerts,
  onAddAlert,
  onRemoveAlert,
  onToggleActive,
  onResetTriggered,
  onTestTrigger,
  permission,
  onRequestPermission,
  onNavigateToMandi,
  onNavigateToMarket,
}) => {
  const { language, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'manage' | 'create'>(
    initialCropId ? 'create' : 'manage'
  );

  // Form states
  const [selectedCropId, setSelectedCropId] = useState<string>(initialCropId || 'tomato');
  const [selectedMandiId, setSelectedMandiId] = useState<string>(initialMandiId || 'kolar');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetPrice, setTargetPrice] = useState<number>(25);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Sync initial props when opened
  useEffect(() => {
    if (initialCropId) {
      setSelectedCropId(initialCropId);
      setActiveTab('create');
    }
    if (initialMandiId) {
      setSelectedMandiId(initialMandiId);
    }
  }, [initialCropId, initialMandiId, isOpen]);

  // Update target price default when crop/mandi changes
  useEffect(() => {
    const crop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
    const mandi = MANDIS.find((m) => m.id === selectedMandiId) || MANDIS[0];
    const currentRate = Math.round(crop.base * mandi.priceModifier);
    if (condition === 'above') {
      setTargetPrice(Math.round(currentRate * 1.15));
    } else {
      setTargetPrice(Math.max(1, Math.round(currentRate * 0.85)));
    }
  }, [selectedCropId, selectedMandiId, condition]);

  if (!isOpen) return null;

  const currentCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  const currentMandi = MANDIS.find((m) => m.id === selectedMandiId) || MANDIS[0];
  const currentModalPrice = Math.round(currentCrop.base * currentMandi.priceModifier);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAlert({
      cropId: currentCrop.id,
      cropNameEn: currentCrop.en,
      cropNameKn: currentCrop.kn,
      cropGlyph: currentCrop.glyph,
      mandiId: currentMandi.id,
      mandiNameEn: currentMandi.nameEn,
      mandiNameKn: currentMandi.nameKn,
      targetPricePerKg: targetPrice,
      condition,
      isActive: true,
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setActiveTab('manage');
    }, 1200);
  };

  const adjustPriceByPercent = (percent: number) => {
    const newPrice = Math.max(1, Math.round(currentModalPrice * (1 + percent / 100)));
    setTargetPrice(newPrice);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-xl shadow-md shrink-0">
            <BellRing className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              {language === 'kn' ? 'ಬೆಳೆ ದರ ಎಚ್ಚರಿಕೆ ಕೇಂದ್ರ (Price Alerts)' : 'APMC Crop Price Alerts'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'kn'
                ? 'ನಿಮ್ಮ ನೆಚ್ಚಿನ ಬೆಳೆಗಳಿಗೆ ಗುರಿ ದರ ನಿಗದಿಪಡಿಸಿ, ಮಾರುಕಟ್ಟೆ ದರ ಮುಟ್ಟಿದಾಗ ನೇರ ನೋಟಿಫಿಕೇಶನ್ ಪಡೆಯಿರಿ.'
                : 'Get instant push notifications and audio chimes when Karnataka mandi rates reach your target.'}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl mb-6 text-xs font-bold shadow-inner">
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'manage'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{language === 'kn' ? 'ನನ್ನ ಅಲರ್ಟ್‌ಗಳು' : 'Active Alerts'}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'manage' ? 'bg-emerald-900 text-amber-300' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {alerts.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'create'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'kn' ? 'ಹೊಸ ಅಲರ್ಟ್ ಸೇರಿಸಿ' : 'Create New Alert'}</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: MANAGE ALERTS */}
        {/* ========================================================================= */}
        {activeTab === 'manage' && (
          <div className="space-y-4">
            {/* Top Toolbar: Push Notification Status & Quick Test Trigger */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-slate-700">
                  {permission === 'granted' ? (
                    <strong className="text-emerald-800">✓ Browser Push Notifications Active</strong>
                  ) : (
                    <span className="text-slate-600">
                      Push notifications are currently{' '}
                      <strong className="text-amber-800">{permission}</strong>.
                    </span>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {permission !== 'granted' && (
                  <button
                    onClick={onRequestPermission}
                    className="px-2.5 py-1 bg-emerald-800 text-white rounded-lg font-bold text-[11px] hover:bg-emerald-700 transition-colors"
                  >
                    Enable Push
                  </button>
                )}
                <button
                  onClick={onTestTrigger}
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-xs transition-colors"
                  title="Check chime audio and alert preview"
                >
                  <Play className="w-3 h-3 fill-emerald-950" />
                  <span>{language === 'kn' ? 'ಧ್ವನಿ ಪರಿಶೀಲನೆ' : 'Check Audio Chime'}</span>
                </button>
              </div>
            </div>

            {/* Alerts List */}
            {alerts.length === 0 ? (
              <div className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 space-y-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto text-slate-400 shadow-xs border border-slate-200">
                  <Bell className="w-6 h-6 text-slate-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    {language === 'kn' ? 'ಯಾವುದೇ ಬೆಲೆ ಅಲರ್ಟ್ ಸೇರಿಸಿಲ್ಲ' : 'No price alerts set yet'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    {language === 'kn'
                      ? 'ಟೊಮೆಟೊ, ಈರುಳ್ಳಿ ಅಥವಾ ಅಡಿಕೆಗೆ ಗುರಿ ದರ ನಿಗದಿಪಡಿಸಿ, ದರ ಹೆಚ್ಚಿದಾಗ ತಕ್ಷಣ ತಿಳಿಯಿರಿ.'
                      : 'Set a target rate for your crops to receive immediate alerts when APMC mandi prices surge.'}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('create')}
                  className="px-4 py-2 bg-emerald-800 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 shadow-xs"
                >
                  {language === 'kn' ? 'ಮೊದಲ ಅಲರ್ಟ್ ಸೇರಿಸಿ' : 'Create First Price Alert'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {alerts.map((alert) => {
                  const crop = CROPS.find((c) => c.id === alert.cropId);
                  const mandi = MANDIS.find((m) => m.id === alert.mandiId);
                  const currentPrice = crop && mandi ? Math.round(crop.base * mandi.priceModifier) : 0;
                  const isTriggered = alert.status === 'triggered';

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                        isTriggered
                          ? 'bg-amber-50/70 border-amber-300 shadow-xs ring-1 ring-amber-400/40'
                          : alert.isActive
                          ? 'bg-white border-slate-200 shadow-xs hover:border-emerald-300'
                          : 'bg-slate-50/70 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-2xl shrink-0 border border-slate-200 shadow-inner">
                            {alert.cropGlyph}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-slate-900 text-sm">
                                {language === 'kn' ? alert.cropNameKn : alert.cropNameEn}
                              </h4>
                              <span className="text-[11px] text-slate-500 font-medium">
                                · {language === 'kn' ? alert.mandiNameKn : alert.mandiNameEn}
                              </span>
                            </div>

                            <div className="mt-1 flex items-center gap-2 text-xs flex-wrap">
                              <span
                                className={`font-semibold flex items-center gap-1 ${
                                  alert.condition === 'above' ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {alert.condition === 'above' ? (
                                  <>
                                    <TrendingUp className="w-3.5 h-3.5" />
                                    <span>Target $\ge$ ₹{alert.targetPricePerKg}/kg</span>
                                  </>
                                ) : (
                                  <>
                                    <TrendingDown className="w-3.5 h-3.5" />
                                    <span>Floor $\le$ ₹{alert.targetPricePerKg}/kg</span>
                                  </>
                                )}
                              </span>

                              <span className="text-slate-400">·</span>
                              <span className="font-mono text-slate-600">
                                Current APMC: <strong>₹{currentPrice}/kg</strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status Badge & Toggle */}
                        <div className="flex items-center gap-2 shrink-0">
                          {isTriggered ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400 text-emerald-950 uppercase tracking-wider animate-pulse">
                              Triggered!
                            </span>
                          ) : (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                alert.isActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {alert.isActive ? 'Monitoring' : 'Paused'}
                            </span>
                          )}

                          <button
                            onClick={() => onToggleActive(alert.id)}
                            className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                              alert.isActive ? 'bg-emerald-700 justify-end' : 'bg-slate-300 justify-start'
                            }`}
                            title={alert.isActive ? 'Pause alert' : 'Resume alert'}
                          >
                            <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                          </button>
                        </div>
                      </div>

                      {/* Card Action Footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        {isTriggered ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onResetTriggered(alert.id)}
                              className="text-[11px] text-slate-600 hover:text-slate-900 font-semibold underline"
                            >
                              Reset Status
                            </button>
                            {onNavigateToMarket && (
                              <button
                                onClick={() => {
                                  onClose();
                                  onNavigateToMarket(alert.cropId);
                                }}
                                className="text-[11px] text-emerald-800 font-bold hover:text-emerald-950 flex items-center gap-1 bg-emerald-100/70 px-2.5 py-1 rounded-md"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                <span>Sell Harvest Now &rarr;</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">
                            Auto-checking APMC rate boards
                          </span>
                        )}

                        <button
                          onClick={() => onRemoveAlert(alert.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors"
                          title="Delete alert"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: CREATE NEW ALERT */}
        {/* ========================================================================= */}
        {activeTab === 'create' && (
          <form onSubmit={handleSave} className="space-y-4">
            {saveSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2 border border-emerald-300 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {language === 'kn'
                    ? 'ಬೆಲೆ ಎಚ್ಚರಿಕೆ ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ!'
                    : 'Price alert successfully configured and activated!'}
                </span>
              </div>
            )}

            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'kn' ? '1. ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ (Crop)' : '1. Select Crop'}
              </label>
              <select
                value={selectedCropId}
                onChange={(e) => setSelectedCropId(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              >
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.glyph} {language === 'kn' ? c.kn : c.en} ({c.group})
                  </option>
                ))}
              </select>
            </div>

            {/* Mandi Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'kn' ? '2. ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ (APMC Mandi)' : '2. Select APMC Mandi'}
              </label>
              <select
                value={selectedMandiId}
                onChange={(e) => setSelectedMandiId(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              >
                {MANDIS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {language === 'kn' ? m.nameKn : m.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Current Modal APMC Price Display */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">
                Today&apos;s Modal Price at {currentMandi.nameEn}:
              </span>
              <span className="text-base font-bold font-mono text-emerald-900 tabular-nums">
                ₹{currentModalPrice} / kg
              </span>
            </div>

            {/* Trigger Condition Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                3. Alert Trigger Condition
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCondition('above')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    condition === 'above'
                      ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                  <div className="text-left">
                    <span className="block">Target Exceeded (High)</span>
                    <span className="text-[10px] text-slate-500 font-normal">Notify when rate reaches or rises above</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCondition('below')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    condition === 'below'
                      ? 'border-rose-600 bg-rose-50/80 text-rose-950 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <TrendingDown className="w-4 h-4 text-rose-700" />
                  <div className="text-left">
                    <span className="block">Floor Drop Alert (Low)</span>
                    <span className="text-[10px] text-slate-500 font-normal">Notify when rate falls below threshold</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Target Price Configuration */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                4. Target Threshold Price (₹ per kg)
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTargetPrice((prev) => Math.max(1, prev - 1))}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center transition-colors"
                >
                  -
                </button>
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(Math.max(1, Number(e.target.value) || 0))}
                    className="w-full text-base font-bold font-mono pl-8 pr-12 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-600 tabular-nums"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                    / kg
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setTargetPrice((prev) => prev + 1)}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center transition-colors"
                >
                  +
                </button>
              </div>

              {/* Quick Percent Presets */}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[11px] text-slate-400 font-medium">Quick Target:</span>
                <button
                  type="button"
                  onClick={() => adjustPriceByPercent(10)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 transition-colors"
                >
                  +10%
                </button>
                <button
                  type="button"
                  onClick={() => adjustPriceByPercent(20)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 transition-colors"
                >
                  +20%
                </button>
                <button
                  type="button"
                  onClick={() => adjustPriceByPercent(30)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 transition-colors"
                >
                  +30%
                </button>
                <button
                  type="button"
                  onClick={() => adjustPriceByPercent(-15)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 transition-colors"
                >
                  -15% (Floor)
                </button>
              </div>
            </div>

            {/* Notification Permission Callout */}
            {permission !== 'granted' && (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Browser notifications are not yet enabled on this device.</span>
                </div>
                <button
                  type="button"
                  onClick={onRequestPermission}
                  className="px-2.5 py-1 bg-amber-400 text-emerald-950 font-bold rounded-lg text-[11px] hover:bg-amber-300"
                >
                  Allow
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2"
            >
              <BellRing className="w-4 h-4 text-amber-300" />
              <span>
                {language === 'kn' ? 'ಬೆಲೆ ಎಚ್ಚರಿಕೆ ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Save & Activate Price Alert'}
              </span>
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Dual trigger: Web Push Notification + In-App Chime</span>
          <button
            onClick={onClose}
            className="font-semibold text-slate-600 hover:text-slate-800"
          >
            {language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
