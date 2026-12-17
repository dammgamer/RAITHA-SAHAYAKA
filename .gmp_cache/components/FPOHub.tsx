import React, { useState, useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  KARNATAKA_FPOS,
  FPOOrganization,
  FPOActiveLot,
  DISTRICTS
} from '../data/raithaData';
import {
  Building2,
  Users,
  Package,
  Award,
  Phone,
  MessageCircle,
  Volume2,
  Search,
  Filter,
  CheckCircle2,
  FileCheck,
  Truck,
  TrendingUp,
  MapPin,
  Calendar,
  X,
  Send,
  Sparkles,
  Share2
} from 'lucide-react';

interface FPOHubProps {
  onSpeakText?: (text: string, lang?: string) => void;
  onNavigateToMandi?: () => void;
}

export const FPOHub: React.FC<FPOHubProps> = ({ onSpeakText, onNavigateToMandi }) => {
  const { language, t } = useLanguage();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedPromoter, setSelectedPromoter] = useState<string>('all');
  const [selectedCropFilter, setSelectedCropFilter] = useState<string>('all');

  // Modal state for bulk inquiry
  const [selectedFPOForQuote, setSelectedFPOForQuote] = useState<{
    fpo: FPOOrganization;
    lot: FPOActiveLot;
  } | null>(null);

  const [quoteQtyMT, setQuoteQtyMT] = useState<number>(5);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerCity, setBuyerCity] = useState('');
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  // Filtered FPOs
  const filteredFPOs = useMemo(() => {
    return KARNATAKA_FPOS.filter((fpo) => {
      // District filter
      if (selectedDistrict !== 'all' && fpo.districtId !== selectedDistrict) {
        return false;
      }

      // Promoter filter
      if (selectedPromoter !== 'all' && fpo.promoter !== selectedPromoter) {
        return false;
      }

      // Crop filter
      if (selectedCropFilter !== 'all') {
        const matchesEn = fpo.primaryCropsEn.some((c) =>
          c.toLowerCase().includes(selectedCropFilter.toLowerCase())
        );
        const matchesKn = fpo.primaryCropsKn.some((c) =>
          c.includes(selectedCropFilter)
        );
        const matchesLot = fpo.activeLots.some((l) =>
          l.cropNameEn.toLowerCase().includes(selectedCropFilter.toLowerCase()) ||
          l.cropNameKn.includes(selectedCropFilter)
        );
        if (!matchesEn && !matchesKn && !matchesLot) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName =
          fpo.nameEn.toLowerCase().includes(query) ||
          fpo.nameKn.toLowerCase().includes(query);
        const matchesTaluk =
          fpo.talukEn.toLowerCase().includes(query) ||
          fpo.talukKn.toLowerCase().includes(query);
        const matchesCrops =
          fpo.primaryCropsEn.some((c) => c.toLowerCase().includes(query)) ||
          fpo.primaryCropsKn.some((c) => c.toLowerCase().includes(query));
        const matchesCert = fpo.certifications.some((c) =>
          c.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesTaluk && !matchesCrops && !matchesCert) {
          return false;
        }
      }

      return true;
    });
  }, [searchQuery, selectedDistrict, selectedPromoter, selectedCropFilter]);

  // Aggregate stats
  const totalFPOs = KARNATAKA_FPOS.length;
  const totalFarmers = KARNATAKA_FPOS.reduce((sum, f) => sum + f.memberCount, 0);
  const totalCapacityMT = KARNATAKA_FPOS.reduce((sum, f) => sum + f.capacityPerMonthMT, 0);
  const totalActiveLots = KARNATAKA_FPOS.reduce((sum, f) => sum + f.activeLots.length, 0);

  // Handle Voice Readout for an FPO
  const handleReadFPO = (fpo: FPOOrganization) => {
    const lotsSummaryKn = fpo.activeLots
      .map((l) => `${l.cropNameKn} ${l.quantityMT} ಮೆಟ್ರಿಕ್ ಟನ್, ಪ್ರತಿ ಕೆಜಿಗೆ ${l.offeringPricePerKg} ರೂಪಾಯಿ`)
      .join('. ');

    const lotsSummaryEn = fpo.activeLots
      .map((l) => `${l.cropNameEn} ${l.quantityMT} MT at ${l.offeringPricePerKg} rupees per kg`)
      .join(', ');

    const speechTextKn = `ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ${fpo.talukKn} ಭಾಗದ ${fpo.nameKn} ರೈತ ಉತ್ಪಾದಕ ಸಂಸ್ಥೆಯಲ್ಲಿ ${fpo.memberCount} ಜನ ರೈತ ಬಾಂಧವರು ಒಂದಾಗಿ ವ್ಯಾಪಾರ ಮಾಡುತ್ತಿದ್ದಾರೆ. ಇಲ್ಲಿ ತಿಂಗಳಿಗೆ ${fpo.capacityPerMonthMT} ಮೆಟ್ರಿಕ್ ಟನ್ ಸಗಟು ದಾಸ್ತಾನು ಸಾಮರ್ಥ್ಯವಿದೆ. ಪ್ರಸ್ತುತ ಲಭ್ಯವಿರುವ ದಾಸ್ತಾನು: ${lotsSummaryKn}. ಸಂಪರ್ಕಕ್ಕೆ ${fpo.contactPerson} ಅಣ್ಣಾವ್ರನ್ನು ${fpo.contactPhone} ನಂಬರ್‌ನಲ್ಲಿ ಮಾತನಾಡಿಸಿ ಅಣ್ಣಾವ್ರೇ!`;

    const speechTextEn = `Namaskara Annavre! ${fpo.nameEn} based in ${fpo.talukEn} has ${fpo.memberCount} member farmers with monthly aggregation capacity of ${fpo.capacityPerMonthMT} metric tonnes. Current bulk produce available: ${lotsSummaryEn}. For direct bulk procurement, contact ${fpo.contactPerson} at ${fpo.contactPhone}.`;

    if (onSpeakText) {
      onSpeakText(language === 'kn' ? speechTextKn : speechTextEn, language === 'kn' ? 'kn' : 'en');
    }
  };

  const openQuoteModal = (fpo: FPOOrganization, lot: FPOActiveLot) => {
    setSelectedFPOForQuote({ fpo, lot });
    setQuoteQtyMT(Math.min(5, lot.quantityMT));
    setQuoteSubmitted(false);
  };

  const handleSendWhatsApp = (fpo: FPOOrganization, lot?: FPOActiveLot, customQtyMT?: number) => {
    const cleanPhone = fpo.contactPhone.replace(/[^0-9]/g, '');
    let message = '';
    if (lot && customQtyMT) {
      message = `Hello ${fpo.contactPerson} (${fpo.nameEn}),\nI am interested in procuring ${customQtyMT} MT of ${lot.cropNameEn} (Offered @ ₹${lot.offeringPricePerKg}/kg). Please share formal commercial invoice and dispatch timeline.`;
    } else {
      message = `Hello ${fpo.contactPerson} (${fpo.nameEn}),\nI am contacting you through Karnataka Raitha Sahayaka FPO Trading Hub regarding wholesale agricultural procurement.`;
    }
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-[#faf8f5] min-h-screen pb-20 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero Section */}
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-stone-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-emerald-800/40 relative overflow-hidden mb-8">
          <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-full text-xs font-semibold mb-3">
              <Award className="w-3.5 h-3.5" />
              <span>
                {language === 'kn'
                  ? 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ / ನಬಾರ್ಡ್ ಮಾನ್ಯತೆ ಪಡೆದ ರೈತ ಉತ್ಪಾದಕ ಸಂಸ್ಥೆಗಳು'
                  : 'NABARD & SFAC Certified Farmer Producer Organizations'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-amber-50">
              {language === 'kn'
                ? 'ಕರ್ನಾಟಕ ಎಫ್‌ಪಿಒ ಸಾಮೂಹಿಕ ವ್ಯಾಪಾರ ಮಾರುಕಟ್ಟೆ'
                : 'Karnataka FPO Collective Trading Hub'}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-emerald-100 font-normal leading-relaxed">
              {language === 'kn'
                ? 'ರೈತ ಉತ್ಪಾದಕ ಸಂಘಗಳೊಂದಿಗೆ ನೇರ ಸಗಟು ಖರೀದಿ ಮತ್ತು ಮಾರಾಟ. ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಮೆಟ್ರಿಕ್ ಟನ್ ಪ್ರಮಾಣದ ಪ್ರೀಮಿಯಂ ಬೆಳೆಗಳು, ಜಿಐ ಟ್ಯಾಗ್ ಉತ್ಪನ್ನಗಳು ಮತ್ತು ಆನ್‌ಲೈನ್ ಕೊಟೇಶನ್.'
                : 'Connect directly with certified farmer collectives across all Karnataka districts. Procure bulk harvest lots in Metric Tons with verifiable certifications, GI-tag origin, and direct CEO contacts.'}
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-800/60">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                  {language === 'kn' ? 'ಪ್ರಮಾಣೀಕೃತ ಎಫ್‌ಪಿಒ' : 'Certified FPOs'}
                </p>
                <p className="text-xl sm:text-2xl font-serif font-bold text-amber-400 mt-0.5">
                  {totalFPOs}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                  {language === 'kn' ? 'ನೋಂದಾಯಿತ ರೈತರು' : 'Farmer Members'}
                </p>
                <p className="text-xl sm:text-2xl font-serif font-bold text-amber-400 mt-0.5">
                  {totalFarmers.toLocaleString()}+
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                  {language === 'kn' ? 'ತಿಂಗಳ ಸಾಮರ್ಥ್ಯ' : 'Monthly Supply'}
                </p>
                <p className="text-xl sm:text-2xl font-serif font-bold text-amber-400 mt-0.5">
                  {totalCapacityMT.toLocaleString()} MT
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                  {language === 'kn' ? 'ಸಕ್ರಿಯ ಸಗಟು ಲಾಟ್‌ಗಳು' : 'Active Bulk Lots'}
                </p>
                <p className="text-xl sm:text-2xl font-serif font-bold text-amber-400 mt-0.5">
                  {totalActiveLots} Lots
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-stone-200 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'kn'
                    ? 'ಎಫ್‌ಪಿಒ ಹೆಸರು, ತಾಲೂಕು, ಬೆಳೆ (ಟೊಮೆಟೊ, ಕೊಬ್ಬರಿ, ತೊಗರಿ)...'
                    : 'Search FPO name, taluk, crop (e.g., Tomato, Copra, Toor Dal)...'
                }
                className="w-full pl-9 pr-8 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all text-stone-900"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* District Selector */}
            <div className="md:col-span-3">
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:bg-white text-stone-900 font-medium"
              >
                <option value="all">
                  {language === 'kn' ? 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು (All Districts)' : 'All Karnataka Districts'}
                </option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'kn' ? d.kn : d.en}
                  </option>
                ))}
              </select>
            </div>

            {/* Promoter Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedPromoter}
                onChange={(e) => setSelectedPromoter(e.target.value)}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:bg-white text-stone-900 font-medium"
              >
                <option value="all">{language === 'kn' ? 'ಎಲ್ಲಾ ಪ್ರವರ್ತಕರು' : 'All Promoters'}</option>
                <option value="NABARD">NABARD</option>
                <option value="SFAC">SFAC</option>
                <option value="NCDC">NCDC</option>
                <option value="KAPPEC">KAPPEC</option>
              </select>
            </div>

            {/* Quick Crop Tag Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedCropFilter}
                onChange={(e) => setSelectedCropFilter(e.target.value)}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:bg-white text-stone-900 font-medium"
              >
                <option value="all">{language === 'kn' ? 'ಎಲ್ಲಾ ಬೆಳೆಗಳು' : 'All Crop Types'}</option>
                <option value="Tomato">{language === 'kn' ? 'ಟೊಮೆಟೊ' : 'Tomato'}</option>
                <option value="Copra">{language === 'kn' ? 'ಕೊಬ್ಬರಿ (Copra)' : 'Copra'}</option>
                <option value="Tur">{language === 'kn' ? 'ತೊಗರಿ ಬೇಳೆ' : 'Red Gram / Toor'}</option>
                <option value="Chilli">{language === 'kn' ? 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ' : 'Byadgi Chilli'}</option>
                <option value="Coffee">{language === 'kn' ? 'ಕಾಫಿ' : 'Coffee'}</option>
                <option value="Supari">{language === 'kn' ? 'ಅಡಿಕೆ / ಸುಪಾರಿ' : 'Arecanut'}</option>
                <option value="Rice">{language === 'kn' ? 'ಸೋನಾ ಮಸೂರಿ ಅಕ್ಕಿ' : 'Sona Masoori'}</option>
                <option value="Pomegranate">{language === 'kn' ? 'ದಾಳಿಂಬೆ' : 'Pomegranate'}</option>
                <option value="Banana">{language === 'kn' ? 'ಬಾಳೆಹಣ್ಣು' : 'Banana'}</option>
              </select>
            </div>
          </div>

          {/* Active Filter Indicators */}
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs text-stone-500">
            <div>
              <span>{language === 'kn' ? 'ದೊರೆತಿರುವ ಎಫ್‌ಪಿಒಗಳು: ' : 'Showing: '}</span>
              <strong className="text-emerald-900 font-bold">{filteredFPOs.length}</strong>{' '}
              {language === 'kn' ? 'ಸಂಸ್ಥೆಗಳು' : 'Collectives'}
            </div>
            {(searchQuery || selectedDistrict !== 'all' || selectedPromoter !== 'all' || selectedCropFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDistrict('all');
                  setSelectedPromoter('all');
                  setSelectedCropFilter('all');
                }}
                className="text-emerald-700 hover:text-emerald-900 font-semibold underline"
              >
                {language === 'kn' ? 'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ' : 'Clear All Filters'}
              </button>
            )}
          </div>
        </div>

        {/* FPO Cards Grid */}
        <div className="space-y-6">
          {filteredFPOs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-stone-200">
              <Building2 className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h3 className="text-lg font-serif font-bold text-stone-800">
                {language === 'kn' ? 'ಯಾವುದೇ ಎಫ್‌ಪಿಒ ಕಂಡುಬಂದಿಲ್ಲ' : 'No FPOs Match Your Search'}
              </h3>
              <p className="text-sm text-stone-500 max-w-md mx-auto mt-1">
                {language === 'kn'
                  ? 'ದಯವಿಟ್ಟು ಹುಡುಕಾಟದ ಪದಗಳನ್ನು ಬದಲಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ.'
                  : 'Try selecting a different district or clearing specific crop filter queries.'}
              </p>
            </div>
          ) : (
            filteredFPOs.map((fpo) => {
              const districtObj = DISTRICTS.find((d) => d.id === fpo.districtId);
              const districtName = districtObj
                ? language === 'kn'
                  ? districtObj.kn
                  : districtObj.en
                : fpo.districtId;

              return (
                <div
                  key={fpo.id}
                  className="bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Top Bar with Promoter and Registration */}
                  <div className="bg-stone-50/80 px-5 py-3 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {fpo.promoter} Certified
                      </span>
                      <span className="text-xs text-stone-500 font-mono">
                        {fpo.registrationNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Voice Readout Button */}
                      <button
                        onClick={() => handleReadFPO(fpo)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1 transition-colors"
                        title="Listen to this FPO details in Kannada"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{language === 'kn' ? 'ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ' : 'Listen Profile'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Main FPO Body */}
                  <div className="p-5 sm:p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Left: Organization Details */}
                      <div className="lg:col-span-7 space-y-4">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium mb-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>
                              {language === 'kn' ? fpo.talukKn : fpo.talukEn}, {districtName}
                            </span>
                            <span className="text-stone-300">•</span>
                            <span>{language === 'kn' ? 'ಸ್ಥಾಪನೆ' : 'Est.'} {fpo.establishedYear}</span>
                          </div>

                          <h2 className="text-xl font-serif font-bold text-stone-900 leading-snug">
                            {language === 'kn' ? fpo.nameKn : fpo.nameEn}
                          </h2>
                          <p className="text-xs text-stone-500 font-sans mt-0.5">
                            {language === 'kn' ? fpo.nameEn : fpo.nameKn}
                          </p>
                        </div>

                        {/* Key Metrics Badges */}
                        <div className="grid grid-cols-3 gap-2 py-3 border-y border-stone-100">
                          <div>
                            <span className="text-[10px] text-stone-500 uppercase tracking-wider block font-medium">
                              {language === 'kn' ? 'ರೈತ ಸದಸ್ಯರು' : 'Members'}
                            </span>
                            <span className="text-base font-serif font-bold text-emerald-900">
                              {fpo.memberCount.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-stone-500 uppercase tracking-wider block font-medium">
                              {language === 'kn' ? 'ತಿಂಗಳ ಸಾಮರ್ಥ್ಯ' : 'Monthly Agg'}
                            </span>
                            <span className="text-base font-serif font-bold text-emerald-900">
                              {fpo.capacityPerMonthMT} MT
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-stone-500 uppercase tracking-wider block font-medium">
                              {language === 'kn' ? 'ಪ್ರಮುಖ ಬೆಳೆಗಳು' : 'Primary Crops'}
                            </span>
                            <span className="text-xs font-semibold text-stone-800 line-clamp-1">
                              {language === 'kn' ? fpo.primaryCropsKn.join(', ') : fpo.primaryCropsEn.join(', ')}
                            </span>
                          </div>
                        </div>

                        {/* Certifications and GI tags */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {fpo.giTaggedCrops && fpo.giTaggedCrops.length > 0 && (
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-300 rounded-md text-[11px] font-bold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-amber-600" />
                              <span>GI Tag: {fpo.giTaggedCrops.join(', ')}</span>
                            </span>
                          )}
                          {fpo.certifications.map((cert, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-stone-100 text-stone-700 rounded-md text-[11px] font-medium"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>

                        {/* Contact details */}
                        <div className="text-xs text-stone-600 bg-stone-50 rounded-xl p-3 border border-stone-100 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="font-semibold text-stone-900">{fpo.contactPerson}</span>
                            <span className="text-stone-400"> ({fpo.contactRole})</span>
                            <p className="text-[11px] text-stone-500">{fpo.address}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${fpo.contactPhone}`}
                              className="px-3 py-1.5 bg-white border border-stone-300 hover:border-emerald-700 text-stone-800 rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                            >
                              <Phone className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{language === 'kn' ? 'ಕರೆ ಮಾಡಿ' : 'Call'}</span>
                            </a>
                            <button
                              onClick={() => handleSendWhatsApp(fpo)}
                              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-200" />
                              <span>WhatsApp</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Right: Active Bulk Harvest Lots */}
                      <div className="lg:col-span-5 bg-stone-50/70 rounded-xl p-4 border border-stone-200/80 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                              <Package className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{language === 'kn' ? 'ಸಕ್ರಿಯ ಸಗಟು ದಾಸ್ತಾನು' : 'Available Bulk Lots'}</span>
                            </span>
                            <span className="text-[11px] text-stone-500">
                              {fpo.activeLots.length} {language === 'kn' ? 'ಲಾಟ್‌ಗಳು' : 'Lots'}
                            </span>
                          </div>

                          <div className="space-y-2.5">
                            {fpo.activeLots.map((lot, idx) => (
                              <div
                                key={idx}
                                className="bg-white p-3 rounded-lg border border-stone-200 shadow-2xs space-y-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="text-xs font-bold text-stone-900 font-sans">
                                      {language === 'kn' ? lot.cropNameKn : lot.cropNameEn}
                                    </h4>
                                    <p className="text-[11px] text-stone-500">{lot.grade}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-xs font-bold text-emerald-800">
                                      ₹{lot.offeringPricePerKg}
                                    </span>
                                    <span className="text-[10px] text-stone-500"> / kg</span>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-100">
                                  <span>
                                    {language === 'kn' ? 'ದಾಸ್ತಾನು: ' : 'Lot: '}
                                    <strong className="text-stone-800">{lot.quantityMT} MT</strong>
                                  </span>
                                  <span className="text-amber-700 font-medium">
                                    {lot.harvestWindow}
                                  </span>
                                </div>

                                <button
                                  onClick={() => openQuoteModal(fpo, lot)}
                                  className="w-full mt-1 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1 shadow-2xs"
                                >
                                  <FileCheck className="w-3.5 h-3.5 text-amber-300" />
                                  <span>
                                    {language === 'kn'
                                      ? 'ಸಗಟು ಕೊಟೇಶನ್ ವಿನಂತಿಸಿ'
                                      : 'Request Bulk Quote / Book Lot'}
                                  </span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500">
                          <span>{language === 'kn' ? 'ಪ್ಯಾಕಿಂಗ್: ಮಾನದಂಡ ಕ್ರೇಟ್ / ಚೀಲ' : 'Packaging: Crates / Jute Bales'}</span>
                          <span className="text-emerald-700 font-medium">{language === 'kn' ? 'ನೇರ ಜಿಎಸ್‌ಟಿ ಇನ್‌ವಾಯ್ಸ್' : 'Direct Tax Invoice'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bulk Procurement Quote Modal */}
        {selectedFPOForQuote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 space-y-4 my-auto max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div>
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    {language === 'kn' ? 'ಸಗಟು ಖರೀದಿ ಪ್ರಸ್ತಾವನೆ' : 'Bulk Trade Proposal'}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-stone-900">
                    {language === 'kn'
                      ? selectedFPOForQuote.lot.cropNameKn
                      : selectedFPOForQuote.lot.cropNameEn}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedFPOForQuote(null)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!quoteSubmitted ? (
                <div className="space-y-4">
                  <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs space-y-1">
                    <p className="font-semibold text-stone-800">
                      {language === 'kn'
                        ? selectedFPOForQuote.fpo.nameKn
                        : selectedFPOForQuote.fpo.nameEn}
                    </p>
                    <p className="text-stone-500">
                      {language === 'kn'
                        ? `ಲಭ್ಯವಿರುವ ಒಟ್ಟು ದಾಸ್ತಾನು: ${selectedFPOForQuote.lot.quantityMT} MT`
                        : `Total available lot: ${selectedFPOForQuote.lot.quantityMT} MT`}
                    </p>
                    <p className="text-emerald-800 font-bold">
                      {language === 'kn' ? 'ದರ: ' : 'Base Rate: '}
                      ₹{selectedFPOForQuote.lot.offeringPricePerKg} / kg (₹
                      {(selectedFPOForQuote.lot.offeringPricePerKg * 1000).toLocaleString()}{' '}
                      / MT)
                    </p>
                  </div>

                  {/* Quantity selector in Metric Tons */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-700 mb-1">
                      <label>{language === 'kn' ? 'ಅಗತ್ಯವಿರುವ ಪ್ರಮಾಣ (ಮೆಟ್ರಿಕ್ ಟನ್)' : 'Procurement Quantity (MT)'}</label>
                      <span className="text-emerald-800 font-bold">{quoteQtyMT} MT ({quoteQtyMT * 1000} kg)</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={selectedFPOForQuote.lot.quantityMT}
                      step={0.5}
                      value={quoteQtyMT}
                      onChange={(e) => setQuoteQtyMT(parseFloat(e.target.value))}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
                      <span>1 MT</span>
                      <span>{selectedFPOForQuote.lot.quantityMT} MT</span>
                    </div>
                  </div>

                  {/* Estimated Valuation */}
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold block">
                        {language === 'kn' ? 'ಅಂದಾಜು ಒಟ್ಟು ಮೊತ್ತ' : 'Estimated Value'}
                      </span>
                      <span className="text-xs text-stone-600">
                        {quoteQtyMT * 1000} kg × ₹{selectedFPOForQuote.lot.offeringPricePerKg}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-serif font-bold text-emerald-900">
                        ₹{Math.round(quoteQtyMT * 1000 * selectedFPOForQuote.lot.offeringPricePerKg).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-emerald-700 block">
                        ({(quoteQtyMT * 1000 * selectedFPOForQuote.lot.offeringPricePerKg / 100000).toFixed(2)} Lakhs)
                      </span>
                    </div>
                  </div>

                  {/* Buyer Details */}
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಹೆಸರು / ಸಂಸ್ಥೆ' : 'Your Name / Aggregator Business Name'}
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        placeholder={language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿ)' : 'Contact Phone Number'}
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700"
                      />
                      <input
                        type="text"
                        placeholder={language === 'kn' ? 'ವಿತರಣಾ ಮಂಡಿ / ನಗರ' : 'Delivery Destination / Mandi'}
                        value={buyerCity}
                        onChange={(e) => setBuyerCity(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  {/* Submit / WhatsApp action */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => setQuoteSubmitted(true)}
                      className="flex-1 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-300" />
                      <span>{language === 'kn' ? 'ಪ್ರಸ್ತಾವನೆ ಕಳುಹಿಸಿ' : 'Generate Formal Proposal'}</span>
                    </button>
                    <button
                      onClick={() =>
                        handleSendWhatsApp(
                          selectedFPOForQuote.fpo,
                          selectedFPOForQuote.lot,
                          quoteQtyMT
                        )
                      }
                      className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Success Confirmation State */
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-serif font-bold text-stone-900">
                    {language === 'kn'
                      ? 'ಸಗಟು ಪ್ರಸ್ತಾವನೆ ಯಶಸ್ವಿಯಾಗಿ ಸಿದ್ಧಗೊಂಡಿದೆ!'
                      : 'Wholesale Trade Proposal Generated!'}
                  </h4>
                  <p className="text-xs text-stone-600 max-w-sm mx-auto">
                    {language === 'kn'
                      ? `${selectedFPOForQuote.fpo.nameKn} ಸಂಸ್ಥೆಯ ಅಧಿಕಾರಿಗಳಾದ ${selectedFPOForQuote.fpo.contactPerson} ರವರಿಗೆ ನಿಮ್ಮ ಪ್ರಸ್ತಾವನೆ ಕಳುಹಿಸಲು ಸಿದ್ಧವಾಗಿದೆ.`
                      : `Your formal order note for ${quoteQtyMT} MT has been generated for ${selectedFPOForQuote.fpo.nameEn}.`}
                  </p>

                  <div className="pt-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() =>
                        handleSendWhatsApp(
                          selectedFPOForQuote.fpo,
                          selectedFPOForQuote.lot,
                          quoteQtyMT
                        )
                      }
                      className="py-2 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-200" />
                      <span>{language === 'kn' ? 'WhatsApp ಮೂಲಕ ರವಾನಿಸಿ' : 'Dispatch via WhatsApp'}</span>
                    </button>
                    <button
                      onClick={() => setSelectedFPOForQuote(null)}
                      className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold"
                    >
                      {language === 'kn' ? 'ಮುಕ್ತಾಯ' : 'Close'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
