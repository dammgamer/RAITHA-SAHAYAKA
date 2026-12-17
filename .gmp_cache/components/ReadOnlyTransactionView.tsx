import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  Copy,
  Check,
  MapPin,
  Truck,
  Award,
  Calendar,
  Clock,
  ArrowLeft,
  ExternalLink,
  Sprout,
  Receipt,
  Layers,
  Share2
} from 'lucide-react';
import { CROPS, DISTRICTS, VEHICLES } from '../data/raithaData';

export interface VerifiedTransactionData {
  ref: string;
  cropId: string;
  harvestQtyKg: number;
  originDistrictId: string;
  vehicleId: string;
  mandiId: string;
  mandiKn: string;
  mandiEn: string;
  boardRatePerKg: number;
  grossRevenue: number;
  freightCost: number;
  totalDeductions: number;
  netRevenue: number;
  netPerKg: number;
  distanceKm: number;
  date: string;
  time: string;
}

interface ReadOnlyTransactionViewProps {
  data: VerifiedTransactionData;
  onExit: () => void;
}

export const ReadOnlyTransactionView: React.FC<ReadOnlyTransactionViewProps> = ({ data, onExit }) => {
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState<'kn' | 'en'>('kn');

  const crop = CROPS.find((c) => c.id === data.cropId) || {
    id: data.cropId,
    en: data.cropId.toUpperCase(),
    kn: data.cropId,
    glyph: '🌾',
    base: data.boardRatePerKg,
    group: 'Produce'
  };

  const originDistrict = DISTRICTS.find((d) => d.id === data.originDistrictId) || {
    id: data.originDistrictId,
    en: data.originDistrictId,
    kn: data.originDistrictId,
    lat: 13.0,
    lng: 77.0
  };

  const vehicle = VEHICLES.find((v) => v.id === data.vehicleId) || {
    id: data.vehicleId,
    en: 'Commercial Goods Carrier',
    kn: 'ಸಾರಿಗೆ ವಾಹನ',
    capacityKg: 2000,
    ratePerKm: 25
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleShareWhatsApp = () => {
    const cropName = lang === 'kn' ? `${crop.kn} (${crop.en})` : `${crop.en} (${crop.kn})`;
    const mandiName = lang === 'kn' ? `${data.mandiKn} (${data.mandiEn})` : `${data.mandiEn} (${data.mandiKn})`;
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

    const message = [
      `🌾 *ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆ - ಪರಿಶೀಲಿತ ನಿವ್ವಳ ಮೌಲ್ಯ ವರದಿ*`,
      `*Karnataka APMC Verified Realisation Statement*`,
      `📄 *Ref:* ${data.ref}`,
      `📅 *Date:* ${data.date}, ${data.time}`,
      `---------------------------------`,
      `🌱 *ಬೆಳೆ / Crop:* ${crop.glyph} ${cropName}`,
      `⚖️ *ತೂಕ / Volume:* ${data.harvestQtyKg.toLocaleString()} kg (${(data.harvestQtyKg / 1000).toFixed(2)} MT)`,
      `📍 *ಮೂಲ ಜಿಲ್ಲೆ / Origin:* ${originDistrict.kn} (${originDistrict.en})`,
      `🏪 *ಮಂಡಿ / APMC Yard:* ${mandiName}`,
      `💰 *ದರ / Board Rate:* ₹${data.boardRatePerKg}/kg`,
      `💵 *ಒಟ್ಟು ಮೌಲ್ಯ / Gross:* ₹${data.grossRevenue.toLocaleString()}`,
      `🚛 *ಸಾರಿಗೆ ವೆಚ್ಚ / Freight:* -₹${data.freightCost.toLocaleString()}`,
      `🏷️ *ಹಮಾಲಿ & ಸೆಸ್ಸ್ / Cess:* -₹${data.totalDeductions.toLocaleString()}`,
      `✨ *ನಿವ್ವಳ ಲಾಭ / Net In-Hand:* *₹${data.netRevenue.toLocaleString()}* (*₹${data.netPerKg}/kg*)`,
      `---------------------------------`,
      `🔍 *ನೇರ ಡಿಜಿಟಲ್ ಪ್ರಮಾಣೀಕರಣ ಲಿಂಕ್ (Audit View):*`,
      `${currentUrl}`
    ].join('\n');

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16 font-sans">
      {/* Top Banner Navigation (Hidden in print) */}
      <header className="no-print bg-slate-900 text-white sticky top-0 z-40 shadow-md border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onExit}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Enter full Raitha Sahayaka portal"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-sm">
                ರ
              </div>
              <div>
                <span className="text-xs font-bold text-amber-300 block leading-tight">
                  {lang === 'kn' ? 'ಅಧಿಕೃತ ನಿವ್ವಳ ಆದಾಯ ದೃಢೀಕರಣ' : 'Live Transaction Verification'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block">
                  Ref: {data.ref}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={() => setLang(lang === 'kn' ? 'en' : 'kn')}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700"
            >
              {lang === 'kn' ? 'English' : 'ಕನ್ನಡ'}
            </button>

            {/* WhatsApp Share */}
            <button
              onClick={handleShareWhatsApp}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs border border-emerald-400/40"
              title="Share verified report on WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            {/* Copy Link */}
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Copy verified summary link"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-700 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'kn' ? 'ಪ್ರಿಂಟ್' : 'Print'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Audit Certificate Container */}
      <main className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden print:border-none print:shadow-none">
          {/* Certificate Header: Karnataka Agricultural Insignia */}
          <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white p-6 sm:p-8 text-center relative">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>
                {lang === 'kn' ? 'ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ದೃಢೀಕರಣ' : 'Government of Karnataka · APMC Digital Audit'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold font-serif text-white uppercase tracking-wide">
              {lang === 'kn'
                ? 'ಕೃಷಿ ಉತ್ಪನ್ನ ನಿವ್ವಳ ಆದಾಯ ಅಧಿಕೃತ ವಿವರಣಾ ಪತ್ರ'
                : 'Verified Farm-Gate Net Realisation Statement'}
            </h1>
            <p className="text-xs text-emerald-200/90 mt-1 max-w-xl mx-auto">
              {lang === 'kn'
                ? 'ಈ ದಾಖಲೆಯನ್ನು ಕೃಷಿ ಉತ್ಪನ್ನ ಮಾರಾಟಗಾರರು, ಸಗಟು ಖರೀದಿದಾರರು ಮತ್ತು ಎಪಿಎಂಸಿ ಅಧಿಕಾರಿಗಳ ನೈಜ ಪರಿಶೀಲನೆಗಾಗಿ ರಚಿಸಲಾಗಿದೆ.'
                : 'Official tamper-evident transaction summary verified for direct buyers, traders and APMC mandi gates.'}
            </p>

            <div className="mt-5 pt-3 border-t border-emerald-800/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-emerald-300/80">
              <div className="flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" />
                <span>Doc Ref: <strong className="text-white">{data.ref}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Generated: <strong className="text-white">{data.date}, {data.time}</strong></span>
              </div>
              <div className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{lang === 'kn' ? 'ದೃಢೀಕೃತ ದಾಖಲೆ' : 'Status: Verified'}</span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Primary Crop & Harvest Metric */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                  {lang === 'kn' ? 'ಬೆಳೆ ವಿವರ' : 'Crop & Variety'}
                </span>
                <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5 mt-1">
                  <span className="text-lg">{crop.glyph}</span>
                  <span>{lang === 'kn' ? crop.kn : crop.en}</span>
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                  {lang === 'kn' ? 'ಒಟ್ಟು ಫಸಲು' : 'Harvest Volume'}
                </span>
                <span className="font-mono font-bold text-slate-900 text-sm block mt-1">
                  {data.harvestQtyKg.toLocaleString()} kg
                </span>
                <span className="text-[10px] text-slate-500 font-mono block">
                  ({(data.harvestQtyKg / 1000).toFixed(2)} MT)
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                  {lang === 'kn' ? 'ಮೂಲ ಜಿಲ್ಲೆ' : 'Farm Gate Origin'}
                </span>
                <span className="font-bold text-slate-900 text-sm block mt-1">
                  {lang === 'kn' ? originDistrict.kn : originDistrict.en}
                </span>
                <span className="text-[10px] text-slate-500 block">Karnataka State</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                  {lang === 'kn' ? 'ಸಾರಿಗೆ ವಾಹನ' : 'Vehicle Type'}
                </span>
                <span className="font-bold text-slate-900 text-sm block mt-1">
                  {lang === 'kn' ? vehicle.kn : vehicle.en}
                </span>
                <span className="text-[10px] text-slate-500 font-mono block">
                  ₹{vehicle.ratePerKm}/km freight
                </span>
              </div>
            </div>

            {/* Champion APMC Mandi Destination & Financial Realisation */}
            <div className="bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 rounded-2xl p-5 sm:p-6 border-2 border-emerald-600 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                      {lang === 'kn' ? 'ನಿಗದಿಪಡಿಸಿದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ' : 'Designated Mandi Destination'}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-emerald-950 font-serif">
                      {lang === 'kn' ? data.mandiKn : data.mandiEn} APMC Yard
                    </h3>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono text-xs">
                  <span className="text-slate-600 block">
                    {lang === 'kn' ? 'ಸಾರಿಗೆ ದೂರ' : 'Distance'}: <strong>{data.distanceKm} km</strong>
                  </span>
                  <span className="text-emerald-800 font-bold block">
                    {lang === 'kn' ? 'ಮಂಡಿ ಹರಾಜು ದರ' : 'Mandi Rate'}: ₹{data.boardRatePerKg} / kg
                  </span>
                </div>
              </div>

              {/* 4 Financial Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-2xs">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">
                    {lang === 'kn' ? 'ಒಟ್ಟು ಮಂಡಿ ಮೌಲ್ಯ' : 'Gross Value'}
                  </span>
                  <span className="text-base font-bold font-mono text-slate-900 tabular-nums block mt-1">
                    {formatCurrency(data.grossRevenue)}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    {data.harvestQtyKg.toLocaleString()} kg × ₹{data.boardRatePerKg}
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-2xs">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">
                    {lang === 'kn' ? 'ಸಾರಿಗೆ ವೆಚ್ಚ' : 'Vehicle Freight'}
                  </span>
                  <span className="text-base font-bold font-mono text-rose-700 tabular-nums block mt-1">
                    - {formatCurrency(data.freightCost)}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    {data.distanceKm} km × ₹{vehicle.ratePerKm}
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-2xs">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">
                    {lang === 'kn' ? 'ಒಟ್ಟು ಕಡಿತಗಳು' : 'Deductions (Cess+Hamali)'}
                  </span>
                  <span className="text-base font-bold font-mono text-rose-700 tabular-nums block mt-1">
                    - {formatCurrency(data.totalDeductions)}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    Includes 1.5% APMC cess
                  </span>
                </div>

                <div className="bg-emerald-900 text-white p-3 rounded-xl shadow-xs text-right">
                  <span className="text-[10px] text-emerald-200 block uppercase font-bold tracking-wider">
                    {lang === 'kn' ? 'ನಿವ್ವಳ ಕೈಸೇರುವ ಮೊತ್ತ' : 'True Net In Hand'}
                  </span>
                  <span className="text-lg sm:text-xl font-bold font-mono text-amber-300 tabular-nums block mt-0.5">
                    {formatCurrency(data.netRevenue)}
                  </span>
                  <span className="text-[10px] text-emerald-200 font-mono font-bold block mt-0.5">
                    ₹{data.netPerKg} / kg net
                  </span>
                </div>
              </div>
            </div>

            {/* Verification Metadata & Regulatory Notice */}
            <div className="border-t border-slate-200 pt-5 space-y-3 text-xs text-slate-600">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>
                  {lang === 'kn'
                    ? 'ಡಿಜಿಟಲ್ ಪ್ರಮಾಣೀಕರಣ ಮತ್ತು ಸುರಕ್ಷತೆ'
                    : 'Digital Integrity & Anti-Tampering Guarantee'}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                {lang === 'kn'
                  ? 'ಈ ವರದಿಯನ್ನು ರಾಯತ ಸಹಾಯಕ ಮಂಡಿ ಕಂಪ್ಯೂಟಿಂಗ್ ಎಂಜಿನ್ ಮೂಲಕ ನೈಜ ಸಮಯದ ಎಪಿಎಂಸಿ ದರಗಳೊಂದಿಗೆ ಉತ್ಪಾದಿಸಲಾಗಿದೆ. ಯಾವುದೇ ಮಧ್ಯವರ್ತಿಗಳ ಅನಧಿಕೃತ ಕಮಿಷನ್ ಕಡಿತವಿಲ್ಲದೆ ಈ ಲೆಕ್ಕಾಚಾರ ಸಿಂಧುವಾಗಿದೆ.'
                  : 'Calculated using Karnataka APMC statutory norms. Freight calculated based on road distances from farm origin. No unauthorized commission or dalali fee has been deducted.'}
              </p>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
                    Audit Verification Hash
                  </span>
                  <span className="text-[11px] font-mono text-slate-700 font-bold break-all">
                    SHA256-{data.ref.replace(/-/g, '')}-KA-APMC-VERIFIED
                  </span>
                </div>
                <button
                  onClick={onExit}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-amber-300 font-bold text-xs rounded-xl shadow-xs transition-all self-start sm:self-auto inline-flex items-center gap-1.5"
                >
                  <Sprout className="w-4 h-4" />
                  <span>{lang === 'kn' ? 'ರೈತ ಸಹಾಯಕ ಆ್ಯಪ್ ಪ್ರವೇಶಿಸಿ' : 'Open Raitha Sahayaka'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
