import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CROPS,
  DISTRICTS,
  VEHICLES,
  MANDIS,
  calculateRoadDistanceKm,
  Crop,
  Vehicle,
  District,
  Mandi
} from '../data/raithaData';
import {
  Calculator,
  Truck,
  MapPin,
  TrendingUp,
  Award,
  ChevronDown,
  ChevronUp,
  Info,
  DollarSign,
  Layers,
  Printer,
  FileText,
  Download
} from 'lucide-react';
import { NetProfitReportModal } from './NetProfitReportModal';
import { exportNetRealisationPdf } from '../utils/pdfExporter';
import { useApmcLiveSync } from '../hooks/useApmcLiveSync';
import { computeLiveModalRate } from '../utils/apmcRates';

interface NetProfitCalculatorProps {
  selectedCropId: string;
  setSelectedCropId: (cropId: string) => void;
  farmerDistrictId: string;
  setFarmerDistrictId: (districtId: string) => void;
  harvestQty: number;
  setHarvestQty: (qty: number) => void;
}

export const NetProfitCalculator: React.FC<NetProfitCalculatorProps> = ({
  selectedCropId,
  setSelectedCropId,
  farmerDistrictId,
  setFarmerDistrictId,
  harvestQty,
  setHarvestQty,
}) => {
  const { language, t, formatCurrency } = useLanguage();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('pickup');
  const [expandedMandiId, setExpandedMandiId] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const apmcSync = useApmcLiveSync(15000);

  const selectedCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  const selectedDistrict = DISTRICTS.find((d) => d.id === farmerDistrictId) || DISTRICTS[0];
  const selectedVehicle = VEHICLES.find((v) => v.id === selectedVehicleId) || VEHICLES[1];

  // Capacity trips calculation
  const safeQty = Math.max(10, harvestQty);
  const tripsNeeded = Math.max(1, Math.ceil(safeQty / selectedVehicle.capacityKg));

  // Compute realization for all 23 Mandis
  const mandiResults = MANDIS.map((mandi) => {
    const distanceKm = calculateRoadDistanceKm(
      selectedDistrict.lat,
      selectedDistrict.lng,
      mandi.lat,
      mandi.lng
    );

    const liveAdj = apmcSync.data?.adjustments?.[selectedCrop.id];
    const boardRatePerKg = computeLiveModalRate(selectedCrop.base, mandi.priceModifier, liveAdj);
    const grossRevenue = safeQty * boardRatePerKg;
    const freightCost = distanceKm * selectedVehicle.ratePerKm * tripsNeeded;
    const loadingHamali = Math.round(safeQty * 1.5); // standard ₹1.5/kg hamali
    const apmcCess = Math.round(grossRevenue * 0.015); // Karnataka APMC 1.5% cess
    const totalDeductions = freightCost + loadingHamali + apmcCess;
    const netRevenue = Math.max(0, grossRevenue - totalDeductions);
    const netPerKg = (netRevenue / safeQty).toFixed(2);

    return {
      mandi,
      distanceKm,
      boardRatePerKg,
      grossRevenue,
      freightCost,
      loadingHamali,
      apmcCess,
      totalDeductions,
      netRevenue,
      netPerKg: parseFloat(netPerKg),
    };
  });

  // Rank by highest net revenue
  mandiResults.sort((a, b) => b.netRevenue - a.netRevenue);
  const bestMandiResult = mandiResults[0];

  const handleInstantPdfDownload = () => {
    exportNetRealisationPdf({
      selectedCrop,
      selectedDistrict,
      selectedVehicle,
      harvestQty: safeQty,
      tripsNeeded,
      mandiResults,
    });
  };

  const presets = [500, 1000, 2000, 4000, 8000];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Action Zone */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
            <Calculator className="w-4 h-4" />
            <span>Real Net Earnings Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
            {t('home.calcTitle', 'Know your real net before the truck leaves')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              'calc.pageSub',
              'Pick your crop, load and route. We compare every mandi and rank them by what actually reaches your hand.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          <button
            onClick={handleInstantPdfDownload}
            className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-emerald-950 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all touch-manipulation cursor-pointer border border-amber-500/50"
            title="Download Net Realisation PDF directly for offline use"
          >
            <Download className="w-4 h-4" />
            <span>{language === 'kn' ? 'ನೇರ PDF ಡೌನ್‌ಲೋಡ್' : 'Download PDF Report'}</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all touch-manipulation cursor-pointer border border-emerald-700/60"
            title="Preview audit sheet, QR verification & WhatsApp share"
          >
            <FileText className="w-4 h-4 text-amber-300" />
            <span>{language === 'kn' ? 'ವರದಿ ಪೂರ್ವವೀಕ್ಷಣೆ & QR' : 'Preview & QR Audit'}</span>
          </button>
        </div>
      </div>

      {/* Input Parameters Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-700" />
          <span>1. Harvest Load & Origin Details</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Crop Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              {t('common.crop', 'Select Crop')}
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

          {/* Quantity Input with Presets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">
                {t('common.quantity', 'Harvest Quantity (kg)')}
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {(safeQty / 1000).toFixed(2)} Quintals / Tonnes
              </span>
            </div>
            <input
              type="number"
              min="10"
              step="50"
              value={harvestQty}
              onChange={(e) => setHarvestQty(Math.max(10, Number(e.target.value) || 0))}
              className="w-full text-sm font-bold font-mono tabular-nums bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
            />
            {/* Quick preset buttons */}
            <div className="flex items-center gap-1.5 mt-2">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setHarvestQty(p)}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-colors ${
                    harvestQty === p
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p} kg
                </button>
              ))}
            </div>
          </div>

          {/* Farmer Origin District */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('common.from', 'Your Farm District (Origin)')}</span>
              </span>
            </label>
            <select
              value={farmerDistrictId}
              onChange={(e) => setFarmerDistrictId(e.target.value)}
              className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
            >
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {language === 'kn' ? d.kn : d.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Transport Vehicle Selection */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-700" />
              <span>{t('common.vehicle', 'Select Transport Vehicle')}</span>
            </label>
            <span className="text-xs font-medium text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {tripsNeeded} {t('calc.trips', 'trip(s) needed for this load')} ({selectedVehicle.capacityKg} kg cap.)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {VEHICLES.map((vehicle) => {
              const isSelected = selectedVehicleId === vehicle.id;
              const trips = Math.max(1, Math.ceil(safeQty / vehicle.capacityKg));
              return (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-700'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-slate-900">
                      {language === 'kn' ? vehicle.kn : vehicle.en}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-800">
                      ₹{vehicle.ratePerKm}/km
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Cap: {vehicle.capacityKg} kg</span>
                    <span className="font-semibold text-slate-700">{trips} trip(s)</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Formula Explainer */}
        <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 flex items-center justify-between border border-slate-200/60">
          <span className="font-mono text-slate-700 font-semibold">
            {t('calc.formula', 'Net = Gross − Freight − Loading − APMC Cess (1.5%)')}
          </span>
          <span className="text-[11px] text-slate-400">Loading Hamali: ₹1.5/kg fixed</span>
        </div>
      </div>

      {/* Champion Best Mandi Highlight Banner */}
      {bestMandiResult && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-emerald-950 rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-15 pointer-events-none">
            <Award className="w-48 h-48 text-emerald-950" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                <span>Rank #1 Recommendation</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-display text-emerald-950">
                {language === 'kn' ? bestMandiResult.mandi.nameKn : bestMandiResult.mandi.nameEn}
              </h3>
              <p className="text-sm font-medium text-emerald-900">
                {bestMandiResult.distanceKm} km from {selectedDistrict.en} · Board Rate: ₹{bestMandiResult.boardRatePerKg}/kg
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
              <div className="bg-white/90 backdrop-blur-xs rounded-xl p-5 border border-emerald-950/10 text-left sm:text-right w-full sm:w-auto md:min-w-[260px]">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">
                  {t('calc.best', 'Your Take-Home Net')}
                </span>
                <span className="text-3xl font-bold font-mono text-emerald-950 tabular-nums block mt-1">
                  {formatCurrency(bestMandiResult.netRevenue)}
                </span>
                <span className="text-xs font-bold font-mono text-emerald-700 block mt-0.5">
                  ₹{bestMandiResult.netPerKg} net in-hand / kg
                </span>
              </div>

              <button
                onClick={handleInstantPdfDownload}
                className="w-full sm:w-auto px-4 py-2.5 bg-emerald-950 hover:bg-emerald-900 active:scale-95 text-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all touch-manipulation cursor-pointer border border-amber-400/30"
                title="Download complete 23-mandi comparison as offline PDF"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>{language === 'kn' ? 'ಸಂಪೂರ್ಣ ವರದಿ PDF ಡೌನ್‌ಲೋಡ್' : 'Download Full 23-Mandi PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Ranking of All Major Karnataka APMCs */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">
            {t('calc.ranking', 'Every APMC Mandi Ranked by Net Realisation')} ({mandiResults.length} Mandis)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {t('calc.rankingSub', 'Highest net first, after freight, loading and cess.')}
          </p>
        </div>

        <div className="space-y-3">
          {mandiResults.map((result, index) => {
            const isRank1 = index === 0;
            const isExpanded = expandedMandiId === result.mandi.id;

            return (
              <div
                key={result.mandi.id}
                className={`bg-white rounded-xl border transition-all ${
                  isRank1
                    ? 'border-emerald-600 shadow-sm ring-1 ring-emerald-600/30'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div
                  onClick={() => setExpandedMandiId(isExpanded ? null : result.mandi.id)}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold font-mono text-sm ${
                        isRank1
                          ? 'bg-amber-400 text-emerald-950 shadow-xs'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{index + 1}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-base">
                          {language === 'kn' ? result.mandi.nameKn : result.mandi.nameEn}
                        </h4>
                        {result.mandi.isSpecialized && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md hidden sm:inline">
                            {result.mandi.isSpecialized}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-3">
                        <span>Distance: <strong className="font-mono text-slate-700">{result.distanceKm} km</strong></span>
                        <span>·</span>
                        <span>Board Rate: <strong className="font-mono text-emerald-800">₹{result.boardRatePerKg}/kg</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0">
                    <div className="text-left md:text-right">
                      <span className="text-[11px] text-slate-400 block uppercase tracking-wider font-semibold">
                        Net Profit
                      </span>
                      <span className="text-xl font-bold font-mono text-emerald-950 tabular-nums">
                        {formatCurrency(result.netRevenue)}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 block font-mono">
                        (₹{result.netPerKg}/kg)
                      </span>
                    </div>

                    <div className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Cost Breakdown Drawer */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/70 rounded-b-xl">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-slate-400 block mb-0.5">{t('common.gross', 'Gross Revenue')}</span>
                        <span className="font-mono font-bold text-slate-800 tabular-nums">
                          {formatCurrency(result.grossRevenue)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {safeQty} kg × ₹{result.boardRatePerKg}
                        </span>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-slate-400 block mb-0.5">{t('common.freight', 'Freight Transport')}</span>
                        <span className="font-mono font-bold text-rose-700 tabular-nums">
                          −{formatCurrency(result.freightCost)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {result.distanceKm}km × ₹{selectedVehicle.ratePerKm} × {tripsNeeded} trip
                        </span>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-slate-400 block mb-0.5">{t('common.loading_fee', 'Loading Hamali')}</span>
                        <span className="font-mono font-bold text-rose-700 tabular-nums">
                          −{formatCurrency(result.loadingHamali)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          ₹1.50/kg APMC handling
                        </span>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-slate-400 block mb-0.5">{t('common.cess', 'APMC Statutory Cess')}</span>
                        <span className="font-mono font-bold text-rose-700 tabular-nums">
                          −{formatCurrency(result.apmcCess)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          1.5% APMC market cess
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Export as PDF & Print Statement Modal */}
      <NetProfitReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        selectedCrop={selectedCrop}
        selectedDistrict={selectedDistrict}
        selectedVehicle={selectedVehicle}
        harvestQty={safeQty}
        mandiResults={mandiResults}
        tripsNeeded={tripsNeeded}
      />
    </div>
  );
};
