import React, { useState, useMemo, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { CROPS, DISTRICTS, MANDIS, Crop, District, Mandi, calculateRoadDistanceKm } from '../data/raithaData';
import {
  MapPin,
  TrendingUp,
  Navigation,
  Truck,
  ArrowRight,
  Clock,
  Compass,
  Filter,
  Volume2,
  CheckCircle2,
  Info,
  Maximize2,
  Sun,
  Moon,
  Search,
  Layers,
  ChevronRight,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X
} from 'lucide-react';

interface MandiLocationMapProps {
  selectedCrop: Crop;
  farmerDistrict: District;
  onSelectCrop: (cropId: string) => void;
  onSelectMandiForCalc: (mandiId: string, cropId: string) => void;
  onNavigateToMandiDesk?: (mandiId: string, cropId: string) => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

// Bounding box for Karnataka State
const LAT_MIN = 11.5;
const LAT_MAX = 18.6;
const LNG_MIN = 74.0;
const LNG_MAX = 78.6;
const SVG_WIDTH = 800;
const SVG_HEIGHT = 860;
const PADDING_X = 55;
const PADDING_Y = 55;

export function projectToSvg(lat: number, lng: number) {
  const x = PADDING_X + ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * (SVG_WIDTH - 2 * PADDING_X);
  const y = PADDING_Y + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (SVG_HEIGHT - 2 * PADDING_Y);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

type RegionType = 'all' | 'south' | 'north' | 'coastal';

export const MandiLocationMap: React.FC<MandiLocationMapProps> = ({
  selectedCrop,
  farmerDistrict,
  onSelectCrop,
  onSelectMandiForCalc,
  onNavigateToMandiDesk,
  onSpeakText,
}) => {
  const { language, t } = useLanguage();
  const [selectedMandiId, setSelectedMandiId] = useState<string>('yeshwanthpur');
  const [distanceFilter, setDistanceFilter] = useState<'all' | 'nearby' | 'high_price'>('all');
  const [regionFilter, setRegionFilter] = useState<RegionType>('all');
  const [hoveredMandiId, setHoveredMandiId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mapTheme, setMapTheme] = useState<'light' | 'dark'>('light');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showMobileDetailCard, setShowMobileDetailCard] = useState<boolean>(true);

  // Compute pricing across all mandis for this crop
  const mandiPriceData = useMemo(() => {
    const prices = MANDIS.map((mandi) => {
      const price = Math.round(selectedCrop.base * mandi.priceModifier);
      const roadDistKm = calculateRoadDistanceKm(
        farmerDistrict.lat,
        farmerDistrict.lng,
        mandi.lat,
        mandi.lng
      );
      return {
        mandi,
        price,
        roadDistKm,
      };
    });

    const avgPrice = Math.round(
      prices.reduce((sum, item) => sum + item.price, 0) / prices.length
    );

    return prices.map((item) => {
      const diffPct = ((item.price - avgPrice) / avgPrice) * 100;
      let trendCategory: 'above' | 'stable' | 'below' = 'stable';
      if (diffPct >= 2.5) {
        trendCategory = 'above';
      } else if (diffPct <= -2.5) {
        trendCategory = 'below';
      }

      // Estimated freight: base ₹350 + ₹21/km for 1 ton lot (~ ₹0.40 - ₹1.80/kg)
      const estimatedFreightPerKg = Number((0.35 + (item.roadDistKm * 0.007)).toFixed(2));
      const estHours = Math.max(1, Math.round(item.roadDistKm / 42));
      const netPerKg = Number((item.price - estimatedFreightPerKg).toFixed(1));

      // Determine region
      let region: 'south' | 'north' | 'coastal' = 'south';
      if (['mangaluru', 'sirsi'].includes(item.mandi.id)) {
        region = 'coastal';
      } else if (item.mandi.lat >= 14.5) {
        region = 'north';
      }

      return {
        ...item,
        avgPrice,
        diffPct: Math.round(diffPct * 10) / 10,
        trendCategory,
        estimatedFreightPerKg,
        estHours,
        netPerKg,
        region,
      };
    });
  }, [selectedCrop, farmerDistrict]);

  const activeMandiInfo = useMemo(() => {
    return mandiPriceData.find((d) => d.mandi.id === selectedMandiId) || mandiPriceData[0];
  }, [mandiPriceData, selectedMandiId]);

  const hoveredMandiInfo = useMemo(() => {
    if (!hoveredMandiId) return null;
    return mandiPriceData.find((d) => d.mandi.id === hoveredMandiId) || null;
  }, [mandiPriceData, hoveredMandiId]);

  // Filtered list for pins
  const displayedMandis = useMemo(() => {
    return mandiPriceData.filter((item) => {
      if (distanceFilter === 'nearby' && item.roadDistKm > 160) return false;
      if (distanceFilter === 'high_price' && item.trendCategory !== 'above') return false;
      if (regionFilter !== 'all' && item.region !== regionFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.mandi.nameEn.toLowerCase().includes(q) || item.mandi.nameKn.includes(q);
        const matchesDist = item.mandi.districtId.toLowerCase().includes(q);
        if (!matchesName && !matchesDist) return false;
      }

      return true;
    });
  }, [mandiPriceData, distanceFilter, regionFilter, searchQuery]);

  // Dynamic ViewBox for responsive region focus
  const currentViewBox = useMemo(() => {
    if (regionFilter === 'south') {
      return '170 450 580 410';
    } else if (regionFilter === 'north') {
      return '60 30 650 480';
    } else if (regionFilter === 'coastal') {
      return '25 370 380 440';
    }

    if (zoomLevel === 1.3) {
      return '90 90 620 670';
    } else if (zoomLevel === 1.6) {
      return '180 180 440 480';
    }

    return `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`;
  }, [regionFilter, zoomLevel]);

  // Farmer position on map
  const farmerPos = projectToSvg(farmerDistrict.lat, farmerDistrict.lng);
  const activeMandiPos = projectToSvg(activeMandiInfo.mandi.lat, activeMandiInfo.mandi.lng);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-0">
      {/* Top Header & Crop Ribbon */}
      <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/80 via-white to-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{language === 'kn' ? 'ಕರ್ನಾಟಕ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ನಕ್ಷೆ' : 'Karnataka APMC Mandi GeoRadar'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display flex items-center gap-2 flex-wrap">
              <span>{language === 'kn' ? `ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ${selectedCrop.kn} ಧಾರಣೆ ನಕ್ಷೆ` : `Interactive Mandi Price Map for ${selectedCrop.en}`}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {language === 'kn'
                ? 'ನಿಮ್ಮ ಜಮೀನಿನಿಂದ ರಸ್ತೆ ದೂರ, ಲಾರಿ ಬಾಡಿಗೆ ಮತ್ತು ಲಾಭದಾಯಕ ಮಾರುಕಟ್ಟೆಯನ್ನು ಕರ್ನಾಟಕದ ಅಧಿಕೃತ ನಕ್ಷೆಯಲ್ಲಿ ಹೋಲಿಸಿ.'
                : 'Click any APMC yard on Karnataka state map to check live modal rates, truck freight, and net realizations.'}
            </p>
          </div>

          {/* Action Row: Theme Switcher & Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={() => setMapTheme(mapTheme === 'light' ? 'dark' : 'light')}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              title="Toggle Light / Dark Map"
            >
              {mapTheme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Night Radar</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Clean Map</span>
                </>
              )}
            </button>

            {/* Quick Filters */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto scrollbar-none">
              <button
                onClick={() => setDistanceFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  distanceFilter === 'all'
                    ? 'bg-white text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'kn' ? 'ಎಲ್ಲಾ 23' : 'All 23'}
              </button>
              <button
                onClick={() => setDistanceFilter('nearby')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  distanceFilter === 'nearby'
                    ? 'bg-white text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'kn' ? 'ಸಮೀಪದ (<160 ಕಿ.ಮೀ)' : 'Nearby (<160 km)'}
              </button>
              <button
                onClick={() => setDistanceFilter('high_price')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  distanceFilter === 'high_price'
                    ? 'bg-white text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
                {language === 'kn' ? 'ಹೆಚ್ಚು ಬೆಲೆ' : 'High Price'}
              </button>
            </div>
          </div>
        </div>

        {/* Region & Crop Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
          {/* Horizontal Crop Selection Ribbon */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap mr-1">
              {t('common.crop', 'Crop')}:
            </span>
            {CROPS.slice(0, 10).map((crop) => (
              <button
                key={crop.id}
                onClick={() => onSelectCrop(crop.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  selectedCrop.id === crop.id
                    ? 'bg-emerald-800 text-white shadow-sm ring-2 ring-emerald-600/30'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{crop.glyph}</span>
                <span>{language === 'kn' ? crop.kn : crop.en}</span>
              </button>
            ))}
          </div>

          {/* Region Focus Selector */}
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-auto">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">
              Region:
            </span>
            {(['all', 'south', 'north', 'coastal'] as const).map((reg) => (
              <button
                key={reg}
                onClick={() => {
                  setRegionFilter(reg);
                  setZoomLevel(1);
                }}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                  regionFilter === reg
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {reg === 'all'
                  ? language === 'kn' ? 'ಸಮಗ್ರ' : 'All'
                  : reg === 'south'
                  ? language === 'kn' ? 'ದಕ್ಷಿಣ' : 'South'
                  : reg === 'north'
                  ? language === 'kn' ? 'ಉತ್ತರ' : 'North'
                  : language === 'kn' ? 'ಕರಾವಳಿ' : 'Coast'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Map + Side Drawer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 relative">
        {/* Map Viewport Area */}
        <div
          className={`lg:col-span-8 p-3 sm:p-5 relative overflow-hidden flex flex-col items-center justify-center transition-colors duration-300 ${
            mapTheme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
          }`}
        >
          {/* Top Floating Map Status & Search Bar */}
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 z-10 mb-3 px-1">
            {/* Price Trend Color Legend */}
            <div className="flex items-center gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md py-1.5 px-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs" />
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  {language === 'kn' ? 'ಅಧಿಕ ದರ (>+3%)' : 'Above Avg'}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                  {language === 'kn' ? 'ಸಾಮಾನ್ಯ (±3%)' : 'Stable'}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                  {language === 'kn' ? 'ಕಡಿಮೆ (<-3%)' : 'Below Avg'}
                </span>
              </span>
            </div>

            {/* Quick Mandi Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={language === 'kn' ? 'ಮಂಡಿ ಹೆಸರು ಹುಡುಕಿ...' : 'Filter Mandi by name...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium shadow-2xs"
              />
            </div>
          </div>

          {/* SVG Map Container */}
          <div className="relative w-full max-w-[740px] aspect-[800/860] select-none rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 shadow-md">
            {/* Interactive Zoom Controls in Top-Right */}
            <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md">
              <button
                onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.3))}
                disabled={zoomLevel >= 1.6}
                className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel((z) => Math.max(1, z - 0.3))}
                disabled={zoomLevel <= 1}
                className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setZoomLevel(1);
                  setRegionFilter('all');
                }}
                className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <svg
              viewBox={currentViewBox}
              className="w-full h-full transition-all duration-500 ease-out"
            >
              <defs>
                {/* Clean Light Karnataka Fill */}
                <linearGradient id="karnatakaLightFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ecfdf5" />
                  <stop offset="50%" stopColor="#f0fdf4" />
                  <stop offset="100%" stopColor="#e6f7ef" />
                </linearGradient>

                {/* Dark Satellite Karnataka Fill */}
                <linearGradient id="karnatakaDarkFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#064e3b" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#0f172a" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#022c22" stopOpacity="0.85" />
                </linearGradient>

                {/* Arabian Sea Blue Gradient */}
                <linearGradient id="arabianSeaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#bae6fd" stopOpacity={mapTheme === 'dark' ? '0.2' : '0.45'} />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity={mapTheme === 'dark' ? '0.05' : '0.12'} />
                </linearGradient>

                {/* Transit Vector Gradient */}
                <linearGradient id="transitVectorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>

                {/* Pin Shadow */}
                <filter id="pinShadow" x="-25%" y="-25%" width="150%" height="150%">
                  <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodOpacity="0.3" />
                </filter>
              </defs>

              {/* Arabian Sea Region on the West */}
              <rect
                x="0"
                y="0"
                width="220"
                height={SVG_HEIGHT}
                fill="url(#arabianSeaGrad)"
              />

              {/* Coastal Waves Decorative Lines */}
              <g stroke="#38bdf8" strokeWidth="1" strokeDasharray="6 8" opacity={mapTheme === 'dark' ? '0.3' : '0.5'}>
                <path d="M 10,480 Q 40,490 70,480 T 130,480" fill="none" />
                <path d="M 20,550 Q 50,560 90,550 T 150,550" fill="none" />
                <path d="M 30,620 Q 70,630 110,620 T 165,620" fill="none" />
              </g>

              {/* Arabian Sea Label */}
              <g transform="translate(60, 560) rotate(-75)">
                <text
                  x="0"
                  y="0"
                  fill={mapTheme === 'dark' ? '#38bdf8' : '#0284c7'}
                  fontSize="13"
                  fontWeight="bold"
                  letterSpacing="3"
                  opacity="0.65"
                >
                  ARABIAN SEA (ಅರಬ್ಬಿ ಸಮುದ್ರ)
                </text>
              </g>

              {/* Neighboring States Watermarks */}
              <g
                fill={mapTheme === 'dark' ? '#64748b' : '#94a3b8'}
                fontSize="11"
                fontWeight="bold"
                letterSpacing="1.5"
                opacity="0.5"
              >
                <text x="320" y="80">MAHARASHTRA (ಮಹಾರಾಷ್ಟ್ರ)</text>
                <text x="15" y="415">GOA</text>
                <text x="635" y="220">TELANGANA (ತೆಲಂಗಾಣ)</text>
                <text x="650" y="470">ANDHRA PRADESH (ಆಂಧ್ರ)</text>
                <text x="630" y="760">TAMIL NADU (ತಮಿಳುನಾಡು)</text>
                <text x="210" y="795">KERALA (ಕೇರಳ)</text>
              </g>

              {/* Latitude & Longitude Subtle Coordinate Grid */}
              <g
                stroke={mapTheme === 'dark' ? '#334155' : '#cbd5e1'}
                strokeWidth="0.75"
                strokeDasharray="4 6"
                opacity="0.4"
              >
                <line x1="50" y1="138" x2="750" y2="138" />
                <text x="55" y="132" fill="#64748b" fontSize="9" fontFamily="monospace">17.5°N</text>

                <line x1="50" y1="352" x2="750" y2="352" />
                <text x="55" y="346" fill="#64748b" fontSize="9" fontFamily="monospace">15.5°N</text>

                <line x1="50" y1="565" x2="750" y2="565" />
                <text x="55" y="559" fill="#64748b" fontSize="9" fontFamily="monospace">13.5°N</text>

                <line x1="50" y1="725" x2="750" y2="725" />
                <text x="55" y="719" fill="#64748b" fontSize="9" fontFamily="monospace">12.0°N</text>

                <line x1="205" y1="50" x2="205" y2="820" />
                <text x="210" y="810" fill="#64748b" fontSize="9" fontFamily="monospace">75°E</text>

                <line x1="355" y1="50" x2="355" y2="820" />
                <text x="360" y="810" fill="#64748b" fontSize="9" fontFamily="monospace">76°E</text>

                <line x1="505" y1="50" x2="505" y2="820" />
                <text x="510" y="810" fill="#64748b" fontSize="9" fontFamily="monospace">77°E</text>

                <line x1="655" y1="50" x2="655" y2="820" />
                <text x="660" y="810" fill="#64748b" fontSize="9" fontFamily="monospace">78°E</text>
              </g>

              {/* AUTHENTIC GEOGRAPHIC KARNATAKA STATE BOUNDARY */}
              <path
                d="M 572,58
                   C 595,70 615,85 620,110
                   C 625,135 605,160 585,175
                   C 575,205 575,230 568,255
                   C 560,280 575,300 565,320
                   C 540,345 520,385 505,420
                   C 495,455 525,490 545,528
                   C 570,545 605,555 625,565
                   C 660,585 700,605 715,631
                   C 720,650 700,665 680,670
                   C 650,675 635,675 615,685
                   C 595,705 585,730 578,755
                   C 560,775 510,792 455,792
                   C 415,788 380,770 345,755
                   C 310,740 280,725 255,705
                   C 225,690 195,680 182,661
                   C 170,640 162,620 158,600
                   C 150,570 140,540 130,510
                   C 115,480 85,465 74,454
                   C 65,442 75,410 95,390
                   C 110,375 112,355 115,342
                   C 112,310 115,280 135,260
                   C 165,250 200,245 235,238
                   C 280,230 320,215 350,198
                   C 390,185 435,170 470,155
                   C 510,140 545,105 565,75
                   Z"
                fill={mapTheme === 'dark' ? 'url(#karnatakaDarkFill)' : 'url(#karnatakaLightFill)'}
                stroke={mapTheme === 'dark' ? '#10b981' : '#047857'}
                strokeWidth={mapTheme === 'dark' ? '3' : '2.5'}
                className="drop-shadow-md"
              />

              {/* Major Karnataka Rivers (Krishna, Tungabhadra, Cauvery) */}
              <g stroke="#38bdf8" strokeWidth="1.2" opacity={mapTheme === 'dark' ? '0.4' : '0.6'} fill="none">
                {/* Krishna River (North Karnataka) */}
                <path d="M 125,280 Q 230,260 350,220 T 565,320" />
                {/* Tungabhadra River */}
                <path d="M 270,520 Q 340,460 450,410 T 565,320" />
                {/* Cauvery River (South Karnataka) */}
                <path d="M 280,720 Q 370,690 490,700 T 587,755" />
              </g>

              {/* Major Logistics Corridors / Highway Routes (National Highways) */}
              <g stroke={mapTheme === 'dark' ? '#047857' : '#99f6e4'} strokeWidth="1.6" strokeDasharray="4 4" opacity="0.8">
                {/* NH48 (Bengaluru - Tumakuru - Davanagere - Hubballi - Belagavi) */}
                <path d="M 587,645 L 427,620 L 343,492 L 223,394 L 133,344" fill="none" />
                {/* NH44 (Bengaluru - Kolar - AP Border) */}
                <path d="M 587,645 L 675,633 L 715,631" fill="none" />
                {/* NH75 (Bengaluru - Hassan - Mangaluru Port) */}
                <path d="M 587,645 L 370,647 L 183,656" fill="none" />
                {/* NH50 (Bidar - Kalaburagi - Hospete - Chitradurga) */}
                <path d="M 572,60 L 480,189 L 493,421 L 343,492" fill="none" />
                {/* NH67 (Hubballi - Gadag - Koppal - Ballari) */}
                <path d="M 223,394 L 350,400 L 493,421" fill="none" />
                {/* NH206 (Bengaluru - Tiptur - Shivamogga - Sirsi) */}
                <path d="M 587,645 L 427,620 L 290,549 L 180,476" fill="none" />
              </g>

              {/* Regional Division Watermarks */}
              <g
                fill={mapTheme === 'dark' ? '#6ee7b7' : '#047857'}
                fontSize="11"
                fontWeight="bold"
                opacity="0.32"
                textAnchor="middle"
              >
                <text x="490" y="145">KALYANA KARNATAKA (ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ)</text>
                <text x="245" y="320">KITTUR KARNATAKA (ಕಿತ್ತೂರು ಕರ್ನಾಟಕ)</text>
                <text x="200" y="560">KARAVALI & MALNAD (ಕರಾವಳಿ/ಮಲೆನಾಡು)</text>
                <text x="500" y="650">OLD MYSORE (ಹಳೆ ಮೈಸೂರು)</text>
              </g>

              {/* Dynamic Transit Route Line: Farmer's Origin to Selected APMC */}
              <g>
                <line
                  x1={farmerPos.x}
                  y1={farmerPos.y}
                  x2={activeMandiPos.x}
                  y2={activeMandiPos.y}
                  stroke="url(#transitVectorGrad)"
                  strokeWidth="3.2"
                  strokeDasharray="6 4"
                  className="animate-pulse"
                />
                {/* Transit Midpoint Distance Pill */}
                <g transform={`translate(${(farmerPos.x + activeMandiPos.x) / 2}, ${(farmerPos.y + activeMandiPos.y) / 2})`}>
                  <rect
                    x="-38"
                    y="-12"
                    width="76"
                    height="24"
                    rx="12"
                    fill={mapTheme === 'dark' ? '#0f172a' : '#ffffff'}
                    stroke="#d97706"
                    strokeWidth="1.5"
                    className="drop-shadow-md"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill={mapTheme === 'dark' ? '#fbbf24' : '#b45309'}
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {activeMandiInfo.roadDistKm} km
                  </text>
                </g>
              </g>

              {/* Farmer Home Location Pin */}
              <g transform={`translate(${farmerPos.x}, ${farmerPos.y})`} className="z-20">
                <circle r="18" fill="#10b981" fillOpacity="0.3" className="animate-ping" />
                <circle r="10" fill="#047857" stroke="#ffffff" strokeWidth="2.5" />
                <circle r="4" fill="#34d399" />
                {/* Farmer Location Tag */}
                <g transform="translate(0, -20)">
                  <rect
                    x="-46"
                    y="-13"
                    width="92"
                    height="21"
                    rx="10.5"
                    fill="#047857"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    filter="url(#pinShadow)"
                  />
                  <text
                    x="0"
                    y="1.5"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    🏡 {language === 'kn' ? 'ನಿಮ್ಮ ಜಮೀನು' : 'Your Farm'}
                  </text>
                </g>
              </g>

              {/* ALL 23 KARNATAKA APMC MANDI PINS */}
              {displayedMandis.map((item) => {
                const pos = projectToSvg(item.mandi.lat, item.mandi.lng);
                const isSelected = item.mandi.id === selectedMandiId;
                const isHovered = item.mandi.id === hoveredMandiId;

                // Color configuration
                let pinFill = '#f59e0b'; // Amber stable
                let pinBorder = '#d97706';
                let badgeBg = mapTheme === 'dark' ? '#1e293b' : '#ffffff';
                let badgeText = '#92400e';

                if (item.trendCategory === 'above') {
                  pinFill = '#10b981'; // Emerald green
                  pinBorder = '#047857';
                  badgeText = '#065f46';
                } else if (item.trendCategory === 'below') {
                  pinFill = '#f43f5e'; // Rose red
                  pinBorder = '#be123c';
                  badgeText = '#9f1239';
                }

                const shortName = language === 'kn'
                  ? item.mandi.nameKn.split(' ')[0]
                  : item.mandi.nameEn.split(' ')[0];

                return (
                  <g
                    key={item.mandi.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className="cursor-pointer transition-transform duration-200"
                    onClick={() => {
                      setSelectedMandiId(item.mandi.id);
                      setShowMobileDetailCard(true);
                    }}
                    onMouseEnter={() => setHoveredMandiId(item.mandi.id)}
                    onMouseLeave={() => setHoveredMandiId(null)}
                  >
                    {/* Active Pulsing Ring */}
                    {isSelected && (
                      <circle
                        r="26"
                        fill="none"
                        stroke={pinFill}
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                        className="animate-spin"
                        style={{ animationDuration: '8s' }}
                      />
                    )}

                    {/* Outer Halo */}
                    <circle
                      r={isSelected ? '15' : isHovered ? '12' : '8.5'}
                      fill={pinFill}
                      fillOpacity={isSelected ? '0.45' : '0.25'}
                    />

                    {/* Center Node */}
                    <circle
                      r={isSelected ? '7.5' : isHovered ? '6' : '5'}
                      fill={pinFill}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? '2.5' : '1.5'}
                      filter="url(#pinShadow)"
                    />

                    {/* Highly Legible Price Badge Pill */}
                    <g transform={`translate(0, ${pos.y > 750 ? -22 : 18})`}>
                      <rect
                        x="-30"
                        y="-10.5"
                        width="60"
                        height="21"
                        rx="10.5"
                        fill={isSelected ? pinFill : badgeBg}
                        stroke={isSelected ? '#ffffff' : pinBorder}
                        strokeWidth={isSelected ? '2' : '1.2'}
                        filter="url(#pinShadow)"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fill={isSelected ? '#ffffff' : badgeText}
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        ₹{item.price}/kg
                      </text>
                    </g>

                    {/* Mandi Short Name Badge */}
                    {(isSelected || isHovered || item.trendCategory === 'above') && (
                      <g transform={`translate(0, ${pos.y > 750 ? -38 : 36})`}>
                        <rect
                          x="-38"
                          y="-8.5"
                          width="76"
                          height="17"
                          rx="4.5"
                          fill={mapTheme === 'dark' ? '#0f172a' : '#ffffff'}
                          fillOpacity="0.95"
                          stroke={mapTheme === 'dark' ? '#334155' : '#cbd5e1'}
                          strokeWidth="0.8"
                        />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fill={mapTheme === 'dark' ? '#f8fafc' : '#0f172a'}
                          fontSize="9"
                          fontWeight="bold"
                        >
                          {shortName}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* RESPONSIVE FLOATING TOOLTIP ON HOVER */}
            {hoveredMandiInfo && (
              <div
                className="absolute z-40 pointer-events-none transition-all duration-150 transform -translate-x-1/2 -translate-y-full mb-3"
                style={{
                  left: `${(projectToSvg(hoveredMandiInfo.mandi.lat, hoveredMandiInfo.mandi.lng).x / SVG_WIDTH) * 100}%`,
                  top: `${(projectToSvg(hoveredMandiInfo.mandi.lat, hoveredMandiInfo.mandi.lng).y / SVG_HEIGHT) * 100}%`,
                }}
              >
                <div className="bg-slate-900/95 text-white backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-slate-700/80 w-64 space-y-1.5 text-xs animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-300 truncate">
                      {language === 'kn' ? hoveredMandiInfo.mandi.nameKn : hoveredMandiInfo.mandi.nameEn}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                        hoveredMandiInfo.trendCategory === 'above'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : hoveredMandiInfo.trendCategory === 'below'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {hoveredMandiInfo.diffPct > 0 ? `+${hoveredMandiInfo.diffPct}%` : `${hoveredMandiInfo.diffPct}%`}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between pt-1 border-t border-slate-800">
                    <span className="text-[11px] text-slate-400">Modal Price:</span>
                    <span className="font-mono font-bold text-base text-emerald-400">
                      ₹{hoveredMandiInfo.price}/kg
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-300">
                    <span>🚗 {hoveredMandiInfo.roadDistKm} km ({hoveredMandiInfo.estHours}h truck)</span>
                    <span className="text-emerald-300 font-bold">₹{hoveredMandiInfo.netPerKg} net</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Status Bar */}
          <div className="w-full mt-3 pt-2 border-t border-slate-200/90 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>
                <strong>{farmerDistrict.en}</strong> ({language === 'kn' ? 'ನಿಮ್ಮ ಕೇಂದ್ರ ಸ್ಥಾನ' : 'Farmer Origin'})
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {displayedMandis.length} {language === 'kn' ? 'ಮಂಡಿಗಳು ಸಕ್ರಿಯ' : 'Mandis Active on Radar'}
              </span>
            </div>
          </div>
        </div>

        {/* Side Mandi Intelligence & Direct Action Drawer */}
        <div className="lg:col-span-4 p-4 sm:p-6 bg-slate-50 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200">
          <div className="space-y-4">
            {/* Active Mandi Header */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-md">
                  {language === 'kn' ? 'ಆಯ್ಕೆ ಮಾಡಿದ ಎಪಿಎಂಸಿ' : 'Selected APMC Yard'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                    activeMandiInfo.trendCategory === 'above'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : activeMandiInfo.trendCategory === 'below'
                      ? 'bg-rose-100 text-rose-900 border-rose-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  {activeMandiInfo.trendCategory === 'above'
                    ? `+${activeMandiInfo.diffPct}% Above Avg`
                    : activeMandiInfo.trendCategory === 'below'
                    ? `${activeMandiInfo.diffPct}% Below Avg`
                    : 'State Avg Baseline'}
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mt-2 font-display">
                {language === 'kn' ? activeMandiInfo.mandi.nameKn : activeMandiInfo.mandi.nameEn}
              </h3>
              {activeMandiInfo.mandi.isSpecialized && (
                <p className="text-xs text-slate-600 mt-1 font-medium bg-amber-50 border border-amber-200 rounded-lg p-2">
                  ★ {activeMandiInfo.mandi.isSpecialized}
                </p>
              )}
            </div>

            {/* Price Analytics Card */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-baseline justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="text-lg">{selectedCrop.glyph}</span>
                  <span className="font-bold text-slate-800">
                    {language === 'kn' ? selectedCrop.kn : selectedCrop.en}
                  </span>
                  <span>{language === 'kn' ? 'ಇಂದಿನ ಧಾರಣೆ' : 'Modal Rate'}:</span>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-bold font-mono text-emerald-950 tabular-nums">
                    ₹{activeMandiInfo.price}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">/kg</span>
                  <span className="block text-[10px] text-slate-400 font-mono">
                    (₹{activeMandiInfo.price * 100}/Qtl)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Expected Volatility Band:</span>
                  <span className="font-mono font-semibold text-slate-700">
                    ₹{Math.round(activeMandiInfo.price * 0.92)} – ₹{Math.round(activeMandiInfo.price * 1.10)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px]">Estimated Net in Pocket:</span>
                  <span className="font-mono font-bold text-emerald-800 text-sm">
                    ₹{activeMandiInfo.netPerKg}/kg
                  </span>
                </div>
              </div>
            </div>

            {/* Road Logistics & Transit Details */}
            <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200/80 space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-950 font-bold">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <span>Road Route from {farmerDistrict.en}</span>
                </div>
                <span className="font-mono text-xs text-emerald-800 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                  ~{activeMandiInfo.roadDistKm} km
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Travel Time</span>
                  </div>
                  <div className="font-mono font-bold text-slate-800 mt-0.5">
                    ~{activeMandiInfo.estHours} hrs truck
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Est. Freight</span>
                  </div>
                  <div className="font-mono font-bold text-slate-800 mt-0.5">
                    ₹{activeMandiInfo.estimatedFreightPerKg}/kg
                  </div>
                </div>
              </div>
            </div>

            {/* Voice playback announcement in native Kannada / English */}
            {onSpeakText && (
              <button
                onClick={() => {
                  const knText = `ನಮಸ್ಕಾರ ಗೌಡ್ರೇ! ${activeMandiInfo.mandi.nameKn} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಇವತ್ತು ನಿಮ್ಮ ${selectedCrop.kn} ಬೆಳೆಗೆ ಪ್ರತಿ ಕೆಜಿಗೆ ${activeMandiInfo.price} ರೂಪಾಯಿ ದರ ಇದೆ. ನಿಮ್ಮ ${farmerDistrict.kn}ದಿಂದ ರಸ್ತೆ ದೂರ ಸುಮಾರು ${activeMandiInfo.roadDistKm} ಕಿಲೋಮೀಟರ್ ಹಾಗೂ ಲಾರಿ ಚಲಿಸಲು ಸುಮಾರು ${activeMandiInfo.estHours} ಗಂಟೆ ಬೇಕಾಗುತ್ತದೆ. ಲಾರಿ ಬಾಡಿಗೆ ಕಳೆದರೆ ನಿಮಗೆ ಸರಾಸರಿ ${activeMandiInfo.netPerKg} ರೂಪಾಯಿ ನಿವ್ವಳ ಲಾಭ ಉಳಿಯುತ್ತದೆ ಅಣ್ಣಾವ್ರೇ!`;
                  const enText = `Namaskara Gowdre! At ${activeMandiInfo.mandi.nameEn}, today's board rate for ${selectedCrop.en} is ${activeMandiInfo.price} rupees per kg. Road distance from ${farmerDistrict.en} is ${activeMandiInfo.roadDistKm} km (~${activeMandiInfo.estHours} hours transit). Net return after freight is approximately ${activeMandiInfo.netPerKg} rupees per kg.`;
                  onSpeakText(language === 'kn' ? knText : enText, language === 'kn' ? 'kn' : 'en');
                }}
                className="w-full py-2.5 px-3 bg-white hover:bg-slate-100 text-emerald-950 border border-slate-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Volume2 className="w-4 h-4 text-emerald-700" />
                <span>{language === 'kn' ? 'ಮಂಡಿ ವರದಿ ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ' : 'Listen Mandi Audio Report'}</span>
              </button>
            )}
          </div>

          {/* Drawer Action CTAs */}
          <div className="space-y-2 pt-4 border-t border-slate-200 mt-4">
            <button
              onClick={() => onSelectMandiForCalc(activeMandiInfo.mandi.id, selectedCrop.id)}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <span>{language === 'kn' ? 'ಈ ಮಾರುಕಟ್ಟೆಯ ನಿವ್ವಳ ಲಾಭ ಲೆಕ್ಕ ಹಾಕಿ' : 'Calculate Net Profit for this Mandi'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onNavigateToMandiDesk && (
              <button
                onClick={() => onNavigateToMandiDesk(activeMandiInfo.mandi.id, selectedCrop.id)}
                className="w-full py-2 px-4 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'kn' ? '30 ದಿನಗಳ ಧಾರಣೆ ಚಾರ್ಟ್ ನೋಡಿ' : 'View 30-Day Trend Chart'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
