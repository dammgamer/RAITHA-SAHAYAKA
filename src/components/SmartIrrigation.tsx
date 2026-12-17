import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CROPS, Crop } from '../data/raithaData';
import {
  Droplet,
  Sparkles,
  Timer,
  Leaf,
  Layers,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  Info
} from 'lucide-react';

export const SmartIrrigation: React.FC = () => {
  const { language, t } = useLanguage();

  const [selectedCropId, setSelectedCropId] = useState<string>('tomato');
  const [farmAcres, setFarmAcres] = useState<number>(2);
  const [soilType, setSoilType] = useState<'red' | 'black' | 'sandy' | 'clay'>('red');
  const [irrigationMethod, setIrrigationMethod] = useState<'drip' | 'sprinkler' | 'flood'>('drip');
  const [cropStage, setCropStage] = useState<'seedling' | 'vegetative' | 'flowering' | 'harvest'>('flowering');

  const selectedCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];

  // Water requirement calculation
  // Base water per acre per day in liters for different crops
  const cropWaterBase: Record<string, number> = {
    tomato: 14000,
    onion: 11000,
    potato: 13000,
    beans: 9500,
    carrot: 10000,
    cabbage: 12000,
    ragi: 6500,
    maize: 12000,
    jowar: 7000,
    coconut: 22000,
    banana: 28000,
    mango: 16000,
  };

  const stageMultiplier = {
    seedling: 0.5,
    vegetative: 0.85,
    flowering: 1.25,
    harvest: 0.6,
  }[cropStage];

  const soilMultiplier = {
    sandy: 1.2, // loses water quickly
    red: 1.0,
    black: 0.85, // retains water
    clay: 0.9,
  }[soilType];

  const methodEfficiency = {
    drip: 0.55, // 45% water saved compared to flood
    sprinkler: 0.75, // 25% water saved
    flood: 1.0, // baseline
  }[irrigationMethod];

  const floodWaterLiters = Math.round(
    (cropWaterBase[selectedCropId] || 12000) * farmAcres * stageMultiplier * soilMultiplier
  );
  const actualWaterNeededLiters = Math.round(floodWaterLiters * methodEfficiency);
  const waterSavedLiters = floodWaterLiters - actualWaterNeededLiters;
  const savingsPercent = Math.round((waterSavedLiters / floodWaterLiters) * 100);

  // Runtime calculation (assuming standard 2-4 LPH drippers)
  const dripEmitterFlowLph = 2000 * farmAcres; // aggregate system flow rate
  const recommendedHours = (actualWaterNeededLiters / dripEmitterFlowLph).toFixed(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700 uppercase tracking-wider mb-1">
          <Droplet className="w-4 h-4" />
          <span>Karnataka Micro-Irrigation Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
          AI Smart Irrigation & Water Conservation Planner
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Tailored daily water budgets based on Karnataka agro-climatic zones, soil retention and crop stage.
        </p>
      </div>

      {/* Inputs Configuration Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-600" />
          <span>Field & Irrigation Parameters</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Crop */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Crop
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-hidden"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.glyph} {language === 'kn' ? c.kn : c.en}
                </option>
              ))}
            </select>
          </div>

          {/* Farm Acres */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Field Area (Acres / ಗುಂಟೆ)
            </label>
            <input
              type="number"
              min="0.25"
              step="0.25"
              value={farmAcres}
              onChange={(e) => setFarmAcres(Math.max(0.25, Number(e.target.value)))}
              className="w-full text-sm font-bold font-mono bg-white border border-slate-300 rounded-xl px-3.5 py-2.5"
            />
          </div>

          {/* Soil Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Soil Type (ಮಣ್ಣಿನ ಪ್ರಕಾರ)
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value as any)}
              className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5"
            >
              <option value="red">Red Loam / ಕೆಂಪು ಮಣ್ಣು (Moderate retention)</option>
              <option value="black">Black Cotton / ಕಪ್ಪು ಮಣ್ಣು (High water retention)</option>
              <option value="sandy">Sandy Loam / ಮರಳು ಮಿಶ್ರಿತ (High drainage)</option>
              <option value="clay">Clay Soil / ಜೇಡಿ ಮಣ್ಣು (Dense)</option>
            </select>
          </div>
        </div>

        {/* Irrigation Method & Growth Stage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Irrigation System
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'drip', label: 'Drip (ಹನಿ ನೀರಾವರಿ)', efficiency: '90% Eff.' },
                { id: 'sprinkler', label: 'Sprinkler (ತುಂತುರು)', efficiency: '75% Eff.' },
                { id: 'flood', label: 'Flood / Furrow', efficiency: '45% Eff.' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setIrrigationMethod(m.id as any)}
                  className={`p-3 rounded-xl border text-left text-xs ${
                    irrigationMethod === m.id
                      ? 'border-cyan-600 bg-cyan-50/80 ring-1 ring-cyan-600 font-bold text-cyan-950'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <span>{m.label}</span>
                  <span className="block text-[10px] text-slate-400 font-normal mt-0.5">{m.efficiency}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Crop Growth Stage
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'seedling', label: 'Seedling' },
                { id: 'vegetative', label: 'Vegetative' },
                { id: 'flowering', label: 'Flowering' },
                { id: 'harvest', label: 'Maturity' }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCropStage(st.id as any)}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold ${
                    cropStage === st.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-cyan-900 to-sky-950 text-white rounded-2xl p-6 shadow-md border border-cyan-800/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase tracking-wider">
            <Droplet className="w-4 h-4" />
            <span>Daily Water Budget</span>
          </div>
          <span className="text-4xl font-bold font-mono text-white tabular-nums block">
            {actualWaterNeededLiters.toLocaleString()} L
          </span>
          <p className="text-xs text-cyan-200">
            For {farmAcres} acre(s) of {selectedCrop.en} at {cropStage} stage.
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-900 to-green-950 text-white rounded-2xl p-6 shadow-md border border-emerald-800/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <Timer className="w-4 h-4" />
            <span>Recommended Run-Time</span>
          </div>
          <span className="text-4xl font-bold font-mono text-white tabular-nums block">
            {recommendedHours} hrs/day
          </span>
          <p className="text-xs text-emerald-200">
            Split into 2 slots: 06:30 - 08:30 AM & 05:00 - 06:30 PM.
          </p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-yellow-600 text-emerald-950 rounded-2xl p-6 shadow-md border border-amber-400 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 uppercase tracking-wider">
            <TrendingDown className="w-4 h-4" />
            <span>Water Conservation</span>
          </div>
          <span className="text-4xl font-bold font-mono text-emerald-950 tabular-nums block">
            {savingsPercent}% Saved
          </span>
          <p className="text-xs font-medium text-emerald-900">
            Saves ~{waterSavedLiters.toLocaleString()} Liters compared to flooding.
          </p>
        </div>
      </div>

      {/* AI Agricultural Extension Tips */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Karnataka Farm Advisory Notes</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
            <strong className="text-slate-800 block mb-1">Drip Fertigation Schedule:</strong>
            Inject water-soluble fertilizers (19:19:19 NPK) directly through venturi during the middle 50% of the irrigation runtime. Flush system with clean water for the last 15 minutes.
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
            <strong className="text-slate-800 block mb-1">Mulching Recommendation:</strong>
            Using 25-micron silver-black plastic mulch or organic sugarcane trash mulching conserves an additional 25-30% of soil moisture by suppressing evaporation.
          </div>
        </div>
      </div>
    </div>
  );
};
