import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Crop, District, Vehicle } from '../data/raithaData';
import {
  Printer,
  X,
  Download,
  ShieldCheck,
  Award,
  MapPin,
  Truck,
  CheckCircle2,
  QrCode,
  ExternalLink,
  Smartphone,
  Share2,
  MessageSquare
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { exportNetRealisationPdf } from '../utils/pdfExporter';

export interface MandiNetResultItem {
  mandi: {
    id: string;
    nameEn: string;
    nameKn: string;
    districtId: string;
    isSpecialized?: string;
  };
  distanceKm: number;
  boardRatePerKg: number;
  grossRevenue: number;
  freightCost: number;
  loadingHamali: number;
  apmcCess: number;
  totalDeductions: number;
  netRevenue: number;
  netPerKg: number;
}

interface NetProfitReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCrop: Crop;
  selectedDistrict: District;
  selectedVehicle: Vehicle;
  harvestQty: number;
  mandiResults: MandiNetResultItem[];
  tripsNeeded: number;
}

export const NetProfitReportModal: React.FC<NetProfitReportModalProps> = ({
  isOpen,
  onClose,
  selectedCrop,
  selectedDistrict,
  selectedVehicle,
  harvestQty,
  mandiResults,
  tripsNeeded,
}) => {
  const { language, formatCurrency } = useLanguage();
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!isOpen) return null;

  const bestMandi = mandiResults[0];
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const reportId = `KSA-NET-${now.getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

  // Construct dynamic verification URL encoding all calculated audit variables
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const queryParams = new URLSearchParams({
    verify: 'ksa',
    ref: reportId,
    crop: selectedCrop.id,
    qty: harvestQty.toString(),
    orig: selectedDistrict.id,
    veh: selectedVehicle.id,
    mandi: bestMandi ? bestMandi.mandi.id : 'bangalore_binny',
    mkn: bestMandi ? bestMandi.mandi.nameKn : '',
    men: bestMandi ? bestMandi.mandi.nameEn : '',
    rate: bestMandi ? bestMandi.boardRatePerKg.toString() : '0',
    gross: bestMandi ? bestMandi.grossRevenue.toString() : '0',
    freight: bestMandi ? bestMandi.freightCost.toString() : '0',
    deduct: bestMandi ? bestMandi.totalDeductions.toString() : '0',
    net: bestMandi ? bestMandi.netRevenue.toString() : '0',
    npk: bestMandi ? bestMandi.netPerKg.toString() : '0',
    dist: bestMandi ? bestMandi.distanceKm.toString() : '0',
    dt: formattedDate,
    tm: formattedTime,
  });

  const verificationUrl = `${origin}${pathname}?${queryParams.toString()}`;

  const handleDownloadPdf = () => {
    exportNetRealisationPdf({
      selectedCrop,
      selectedDistrict,
      selectedVehicle,
      harvestQty,
      tripsNeeded,
      mandiResults,
      reportId,
    });
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleOpenReadOnlyView = () => {
    if (typeof window !== 'undefined') {
      window.location.href = verificationUrl;
    }
  };

  // Pre-fill rich formatted WhatsApp message for APMC traders and buyers
  const handleShareWhatsApp = () => {
    if (!bestMandi) return;

    const cropName = language === 'kn'
      ? `${selectedCrop.kn} (${selectedCrop.en})`
      : `${selectedCrop.en} (${selectedCrop.kn})`;
    const mandiName = language === 'kn'
      ? `${bestMandi.mandi.nameKn} (${bestMandi.mandi.nameEn})`
      : `${bestMandi.mandi.nameEn} (${bestMandi.mandi.nameKn})`;

    const message = [
      `🌾 *ರೈತ ಸಹಾಯಕ - ಬೆಳೆ ಮಾರಾಟ ನಿವ್ವಳ ಆದಾಯ ವಿವರಣೆ*`,
      `*Raitha Sahayaka - Certified Crop Realisation*`,
      `📄 *Ref No:* ${reportId}`,
      `📅 *ದಿನಾಂಕ:* ${formattedDate}, ${formattedTime}`,
      `---------------------------------`,
      `🌱 *ಬೆಳೆ / Crop:* ${selectedCrop.glyph} ${cropName}`,
      `⚖️ *ಒಟ್ಟು ತೂಕ / Load:* ${harvestQty.toLocaleString()} kg (${(harvestQty / 1000).toFixed(2)} MT)`,
      `📍 *ಮೂಲ ಜಿಲ್ಲೆ / Farm Origin:* ${selectedDistrict.kn} (${selectedDistrict.en})`,
      `🏪 *ಶಿಫಾರಸು ಮಂಡಿ / APMC Yard:* ${mandiName}`,
      `🚚 *ಸಾರಿಗೆ ವಾಹನ:* ${selectedVehicle.kn} (${bestMandi.distanceKm} km)`,
      `---------------------------------`,
      `💰 *ಮಂಡಿ ದರ / Board Rate:* ₹${bestMandi.boardRatePerKg}/kg`,
      `💵 *ಒಟ್ಟು ಮೌಲ್ಯ / Gross:* ₹${bestMandi.grossRevenue.toLocaleString()}`,
      `🚛 *ಸಾರಿಗೆ ವೆಚ್ಚ / Freight:* -₹${bestMandi.freightCost.toLocaleString()}`,
      `🏷️ *ಹಮಾಲಿ & ಸೆಸ್ಸ್ / Cess:* -₹${(bestMandi.loadingHamali + bestMandi.apmcCess).toLocaleString()}`,
      `✨ *ಕೈಗೆ ಸಿಗುವ ನಿವ್ವಳ ಲಾಭ / Net:* *₹${bestMandi.netRevenue.toLocaleString()}* (*₹${bestMandi.netPerKg}/kg in-hand*)`,
      `---------------------------------`,
      `🔍 *ಖರೀದಿದಾರರ ನೇರ ಆನ್‌ಲೈನ್ ಪರಿಶೀಲನಾ ಲಿಂಕ್ (Read-Only Portal):*`,
      `${verificationUrl}`,
      `---------------------------------`,
      `_ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಇಲಾಖೆ ಎಪಿಎಂಸಿ ದರಗಳ ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಲೆಕ್ಕ_`
    ].join('\n');

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto print-modal-backdrop">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 relative my-auto max-h-[96vh] flex flex-col overflow-hidden">
        {/* Modal Toolbar (Hidden on actual print) */}
        <div className="no-print bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-base">
              ರ
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">
                {language === 'kn' ? 'ನಿವ್ವಳ ಆದಾಯ ವರದಿ ಪೂರ್ವವೀಕ್ಷಣೆ' : 'Net Realisation Statement Preview'}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-slate-400">
                {language === 'kn' ? 'WhatsApp ಶೇರ್ ಮಾಡಿ ಅಥವಾ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ' : 'Share via WhatsApp with traders or export as high-res PDF'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Show / Zoom QR Code */}
            <button
              onClick={() => {
                const qrElement = document.getElementById('report-header-qr');
                if (qrElement) {
                  qrElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  qrElement.classList.add('ring-4', 'ring-amber-400');
                  setTimeout(() => qrElement.classList.remove('ring-4', 'ring-amber-400'), 2000);
                }
              }}
              className="px-2.5 sm:px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900 active:scale-95 text-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-amber-400/40 transition-all touch-manipulation cursor-pointer"
              title="Locate and highlight QR Code on sheet"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">QR Code</span>
            </button>

            {/* WhatsApp Share Button */}
            <button
              onClick={handleShareWhatsApp}
              className="px-3 sm:px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all touch-manipulation cursor-pointer border border-emerald-400/40"
              title="Share summary and verification link on WhatsApp"
            >
              <Share2 className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">{language === 'kn' ? 'WhatsApp ಶೇರ್' : 'Share on WhatsApp'}</span>
              <span className="sm:hidden">{language === 'kn' ? 'ಶೇರ್' : 'Share'}</span>
            </button>

            <button
              onClick={handleOpenReadOnlyView}
              className="px-2.5 sm:px-3 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-amber-400/30 transition-all touch-manipulation cursor-pointer"
              title="Open buyer read-only verification view"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden md:inline">{language === 'kn' ? 'ವೆಬ್ ವೀಕ್ಷಣೆ ಪರಿಶೀಲಿಸಿ' : 'Verify Web View'}</span>
              <span className="md:hidden">{language === 'kn' ? 'ಪರಿಶೀಲನೆ' : 'Verify'}</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="px-3 sm:px-3.5 py-2 bg-amber-400 hover:bg-amber-300 active:scale-95 text-emerald-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all touch-manipulation cursor-pointer border border-amber-300"
              title="Download offline PDF file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'kn' ? 'PDF ಡೌನ್‌ಲೋಡ್' : 'Download PDF'}</span>
              <span className="sm:hidden">PDF</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-2.5 sm:px-3 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-all touch-manipulation cursor-pointer"
              title="Print document"
            >
              <Printer className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden md:inline">{language === 'kn' ? 'ಪ್ರಿಂಟ್' : 'Print'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Area (Printable Sheet) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/70">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 text-slate-900 mx-auto max-w-3xl space-y-6 print-sheet">
            {/* Header: Official Karnataka Agricultural Seal, Insignia & Dynamic Verification QR Code */}
            <div className="border-b-2 border-emerald-900/80 pb-5 relative">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-900 text-amber-400 font-bold text-2xl flex items-center justify-center border-2 border-amber-400 shadow-xs shrink-0">
                    ರ
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-emerald-950 uppercase tracking-wider">
                      ಕರ್ನಾಟಕ ಸರ್ಕಾರ · ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಇಲಾಖೆ
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-slate-600">
                      Government of Karnataka · Department of Agricultural Marketing
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-800 font-bold mt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ಪರಿಶೀಲನೆ ವ್ಯವಸ್ಥೆ · Official Digital Audit Record</span>
                    </div>
                  </div>
                </div>

                {/* Header Dynamic QR Code Box for Instant Buyer / APMC Gate Scan */}
                <div id="report-header-qr" className="bg-emerald-50/90 border-2 border-emerald-800/40 rounded-xl p-2.5 flex items-center gap-3 sm:gap-2.5 shadow-xs shrink-0 transition-all duration-300">
                  <div className="bg-white p-1 rounded-lg border border-emerald-200 shadow-xs">
                    <QRCodeSVG
                      value={verificationUrl}
                      size={72}
                      level="M"
                      includeMargin={false}
                    />
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] bg-emerald-800 text-amber-300 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider block w-max">
                      QR Verify
                    </span>
                    <span className="text-[10px] font-bold text-slate-900 block mt-1">
                      ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಿ
                    </span>
                    <span className="text-[9px] text-slate-500 block leading-tight">
                      Scan with phone camera to view live audit
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center">
                <h2 className="text-base sm:text-lg font-bold text-emerald-950 font-serif uppercase tracking-wide">
                  ಕೃಷಿ ಉತ್ಪನ್ನ ನಿವ್ವಳ ಆದಾಯ ಮತ್ತು ಎಪಿಎಂಸಿ ಮಂಡಿ ಹೋಲಿಕೆ ವಿವರಣಾ ಪತ್ರ
                </h2>
                <p className="text-xs text-slate-600 font-medium tracking-tight">
                  Farm-Gate Net Realisation & APMC Mandi Comparison Statement
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Ref: <strong className="text-slate-800">{reportId}</strong></span>
                <span>Date: <strong className="text-slate-800">{formattedDate}, {formattedTime}</strong></span>
              </div>
            </div>

            {/* Harvest & Logistics Parameters */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">ಬೆಳೆ / Crop</span>
                <span className="font-bold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
                  <span>{selectedCrop.glyph}</span>
                  <span>{selectedCrop.kn} ({selectedCrop.en})</span>
                </span>
                {selectedCrop.variety && (
                  <span className="text-[10px] text-slate-500 block mt-0.5">{selectedCrop.variety}</span>
                )}
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">ಫಸಲು / Harvest Load</span>
                <span className="font-mono font-bold text-slate-900 text-sm block mt-0.5">
                  {harvestQty.toLocaleString()} kg
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  ({(harvestQty / 1000).toFixed(2)} Metric Tonnes)
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">ಮೂಲ ಜಿಲ್ಲೆ / Farm Origin</span>
                <span className="font-bold text-slate-900 text-sm block mt-0.5">
                  {selectedDistrict.kn}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  {selectedDistrict.en} ({selectedDistrict.lat.toFixed(2)}°N)
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">ಸಾರಿಗೆ ವಾಹನ / Vehicle</span>
                <span className="font-bold text-slate-900 text-sm block mt-0.5">
                  {selectedVehicle.kn}
                </span>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                  {tripsNeeded} trip(s) · ₹{selectedVehicle.ratePerKm}/km
                </span>
              </div>
            </div>

            {/* Champion APMC Mandi Recommendation Card */}
            {bestMandi && (
              <div className="bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 rounded-2xl p-5 border-2 border-emerald-700/60 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-emerald-200">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-800 text-amber-300 flex items-center justify-center font-bold text-sm">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                        ಅತ್ಯಧಿಕ ನಿವ್ವಳ ಲಾಭ ನೀಡುವ ಮಾರುಕಟ್ಟೆ · Highest Net In-Hand
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-emerald-950 font-serif">
                        {bestMandi.mandi.nameKn} ({bestMandi.mandi.nameEn})
                      </h4>
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono">
                    <span className="text-xs font-semibold text-slate-600 block">ದೂರ: {bestMandi.distanceKm} km</span>
                    <span className="text-xs font-bold text-emerald-800 block">ಮಂಡಿ ದರ: ₹{bestMandi.boardRatePerKg}/kg</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-500 block">ಒಟ್ಟು ಮಂಡಿ ಮೌಲ್ಯ (Gross)</span>
                    <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                      {formatCurrency(bestMandi.grossRevenue)}
                    </span>
                  </div>

                  <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-500 block">ಸಾರಿಗೆ ವೆಚ್ಚ (Freight)</span>
                    <span className="text-sm font-bold font-mono text-rose-700 tabular-nums">
                      - {formatCurrency(bestMandi.freightCost)}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      {bestMandi.distanceKm} km × ₹{selectedVehicle.ratePerKm}
                    </span>
                  </div>

                  <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                    <span className="text-[10px] text-slate-500 block">ಹಮಾಲಿ & ಸೆಸ್ಸ್ (Deductions)</span>
                    <span className="text-sm font-bold font-mono text-rose-700 tabular-nums">
                      - {formatCurrency(bestMandi.loadingHamali + bestMandi.apmcCess)}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      Hamali ₹{bestMandi.loadingHamali} + Cess ₹{bestMandi.apmcCess}
                    </span>
                  </div>

                  <div className="bg-emerald-900 text-white p-2.5 rounded-xl text-right">
                    <span className="text-[10px] text-emerald-200 block uppercase font-bold tracking-wider">
                      ಕೈಗೆ ಸಿಗುವ ನಿವ್ವಳ ಮೊತ್ತ
                    </span>
                    <span className="text-base sm:text-lg font-bold font-mono text-amber-300 tabular-nums block">
                      {formatCurrency(bestMandi.netRevenue)}
                    </span>
                    <span className="text-[10px] text-emerald-200 font-mono font-bold block mt-0.5">
                      ₹{bestMandi.netPerKg} / kg in hand
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Comprehensive All-Mandi Comparison Table */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>ಎಲ್ಲಾ 23 ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳ ನಿವ್ವಳ ಆದಾಯ ಹೋಲಿಕೆ ಪಟ್ಟಿ</span>
                </h4>
                <span className="text-[11px] text-slate-500 font-mono">
                  All 23 Mandis Ranked by Net Take-Home
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-[10px] uppercase font-bold tracking-wider">
                      <th className="py-2.5 px-3">ಕ್ರ.ಸಂ / Mandi Yard</th>
                      <th className="py-2.5 px-2 text-center">ದೂರ (km)</th>
                      <th className="py-2.5 px-2 text-right">ಮಂಡಿ ದರ</th>
                      <th className="py-2.5 px-2 text-right">ಒಟ್ಟು ಮೌಲ್ಯ</th>
                      <th className="py-2.5 px-2 text-right">ವೆಚ್ಚ (Freight+Cess)</th>
                      <th className="py-2.5 px-3 text-right text-emerald-950 font-bold">ನಿವ್ವಳ ಆದಾಯ (Net)</th>
                      <th className="py-2.5 px-3 text-right text-emerald-950 font-bold">₹/kg In Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] tabular-nums">
                    {mandiResults.map((result, idx) => {
                      const isChampion = idx === 0;
                      return (
                        <tr
                          key={result.mandi.id}
                          className={isChampion ? 'bg-emerald-50/70 font-semibold' : idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}
                        >
                          <td className="py-2 px-3 font-sans font-medium text-slate-900">
                            <div className="flex items-center gap-1.5">
                              <span className="w-4 text-slate-400 font-mono text-[10px]">{idx + 1}.</span>
                              <div>
                                <span className="block font-bold">{result.mandi.nameKn}</span>
                                <span className="text-[10px] text-slate-500 font-normal">{result.mandi.nameEn}</span>
                              </div>
                              {isChampion && (
                                <span className="text-[9px] bg-emerald-800 text-amber-300 font-bold px-1.5 py-0.2 rounded-full uppercase ml-1">
                                  Top 1
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center text-slate-600">{result.distanceKm}</td>
                          <td className="py-2 px-2 text-right text-slate-800">₹{result.boardRatePerKg}</td>
                          <td className="py-2 px-2 text-right text-slate-700">{formatCurrency(result.grossRevenue)}</td>
                          <td className="py-2 px-2 text-right text-rose-700">-{formatCurrency(result.totalDeductions)}</td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-950">
                            {formatCurrency(result.netRevenue)}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-800">
                            ₹{result.netPerKg}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Official Guidance & Sign-Off Block with Second High-Contrast QR Code */}
            <div className="pt-4 border-t border-slate-200 text-slate-500 text-[10px] leading-relaxed space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-1 rounded-lg border border-slate-300 shadow-xs shrink-0">
                    <QRCodeSVG
                      value={verificationUrl}
                      size={64}
                      level="M"
                      includeMargin={false}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wide block">
                      ಅಧಿಕೃತ ಆನ್‌ಲೈನ್ ಪ್ರಮಾಣೀಕರಣ / Authenticated Ledger URL
                    </span>
                    <span className="text-[9px] font-mono text-emerald-800 break-all block">
                      {verificationUrl.slice(0, 52)}...
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಎಪಿಎಂಸಿ ದ್ವಾರದಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ತಕ್ಷಣ ನಿವ್ವಳ ಮೌಲ್ಯ ದೃಢೀಕರಿಸಿ.
                    </span>
                  </div>
                </div>

                <div className="no-print flex items-center gap-1.5">
                  <button
                    onClick={handleShareWhatsApp}
                    className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-xs transition-all touch-manipulation cursor-pointer border border-emerald-400/40"
                    title="Share summary with traders via WhatsApp"
                  >
                    <Share2 className="w-3 h-3 text-amber-300" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={handleOpenReadOnlyView}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-xs transition-all touch-manipulation cursor-pointer border border-slate-700"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{language === 'kn' ? 'ನೇರ ಲಿಂಕ್' : 'Open Link'}</span>
                  </button>
                </div>
              </div>

              <p>
                <strong>ಸೂಚನೆ / Regulatory Notice:</strong> ಈ ವಿವರಣಾ ಪತ್ರವು ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಕಾಯ್ದೆ ಹಾಗೂ ನಿಗದಿತ ಎಪಿಎಂಸಿ ದೈನಂದಿನ ಸರಾಸರಿ ದರಗಳ ಆಧಾರದಲ್ಲಿ ಗಣಿಸಲಾಗಿದೆ. ಸಾರಿಗೆ ವೆಚ್ಚಗಳು ಚಾಲಿತ ಡೀಸೆಲ್ ದರ ಮತ್ತು ಸ್ಥಳೀಯ ವಾಹನ ಬಾಡಿಗೆ ಆಧಾರಿತವಾಗಿರುತ್ತವೆ.
              </p>

              <div className="pt-4 flex items-center justify-between text-xs text-slate-700">
                <div className="border-t border-slate-300 pt-1 w-44 text-center font-medium">
                  ರೈತರ ಸಹಿ / Farmer Signature
                </div>
                <div className="border-t border-slate-300 pt-1 w-44 text-center font-medium">
                  ಅಧಿಕೃತ ಮುದ್ರೆ / Authority Stamp
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
