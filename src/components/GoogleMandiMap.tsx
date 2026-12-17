import React, { useState, useEffect, useMemo } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
} from '@vis.gl/react-google-maps';
import {
  MANDIS,
  Crop,
  District,
  Mandi,
  calculateRoadDistanceKm,
} from '../data/raithaData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  MapPin,
  Navigation,
  Calculator,
  TrendingUp,
  Volume2,
  ExternalLink,
  Award,
  Layers,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface GoogleMandiMapProps {
  selectedCrop: Crop;
  farmerDistrict: District;
  onSelectMandiForCalc?: (mandiId: string, cropId: string) => void;
  onNavigateToMandiDesk?: (mandiId: string, cropId: string) => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

const KARNATAKA_CENTER = { lat: 14.52, lng: 75.72 };

export const GoogleMandiMap: React.FC<GoogleMandiMapProps> = ({
  selectedCrop,
  farmerDistrict,
  onSelectMandiForCalc,
  onNavigateToMandiDesk,
  onSpeakText,
}) => {
  const { language } = useLanguage();
  const [apiKey, setApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [loadingKey, setLoadingKey] = useState<boolean>(!import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
  const [selectedMandiId, setSelectedMandiId] = useState<string | null>(null);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid' | 'terrain'>('roadmap');

  // Fetch server-provisioned Google Maps API key if not exposed directly via VITE_ env
  useEffect(() => {
    if (apiKey) {
      setLoadingKey(false);
      return;
    }
    let cancelled = false;
    fetch('/api/config/maps')
      .then((res) => {
        if (res.status === 429) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data?.apiKey) {
          setApiKey(data.apiKey);
        }
      })
      .catch(() => {
        // Fallback cleanly
      })
      .finally(() => {
        if (!cancelled) setLoadingKey(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  const enrichedMandis = useMemo(() => {
    const list = MANDIS.map((mandi) => {
      const ratePerKg = Math.round(selectedCrop.base * mandi.priceModifier);
      const distanceKm = calculateRoadDistanceKm(
        farmerDistrict.lat,
        farmerDistrict.lng,
        mandi.lat,
        mandi.lng
      );
      return {
        ...mandi,
        ratePerKg,
        ratePerQtl: ratePerKg * 100,
        distanceKm,
      };
    });
    const maxRate = Math.max(...list.map((m) => m.ratePerKg));
    return list.map((m) => ({
      ...m,
      isBestRate: m.ratePerKg === maxRate,
    }));
  }, [selectedCrop, farmerDistrict]);

  const activeMandi = useMemo(
    () => enrichedMandis.find((m) => m.id === selectedMandiId) || null,
    [enrichedMandis, selectedMandiId]
  );

  const openDirectionsUrl = (mandi: Mandi) =>
    `https://www.google.com/maps/dir/?api=1&origin=${farmerDistrict.lat},${farmerDistrict.lng}&destination=${mandi.lat},${mandi.lng}&travelmode=driving`;

  if (loadingKey) {
    return (
      <div className="w-full h-[460px] rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
        <span className="text-xs font-semibold">
          {language === 'kn' ? 'ಗೂಗಲ್ ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading Interactive Google Maps...'}
        </span>
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className="w-full h-[380px] rounded-2xl bg-amber-50/70 border border-amber-200 p-6 flex flex-col items-center justify-center text-center gap-3">
        <AlertCircle className="w-8 h-8 text-amber-600" />
        <div className="max-w-md space-y-1">
          <h4 className="font-bold text-slate-900 text-sm">
            {language === 'kn' ? 'ಗೂಗಲ್ ನಕ್ಷೆ ಕೀ ಸಕ್ರಿಯವಾಗುತ್ತಿದೆ' : 'Google Maps API Key Initializing'}
          </h4>
          <p className="text-xs text-slate-600">
            {language === 'kn'
              ? 'ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಕರ್ನಾಟಕ ಎಸ್‌ವಿಜಿ ನಕ್ಷೆ ಬಳಸಿ ಅಥವಾ ಪೇಜ್ ರಿಫ್ರೆಶ್ ಮಾಡಿ.'
              : 'Your Google Maps key is configured via AI Studio secrets. Refresh once provisioned or switch to the SVG Price Map view.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Map Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-900">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>
              {language === 'kn'
                ? `${selectedCrop.kn} — ಎಲ್ಲಾ 23 ಎಪಿಎಂಸಿ ಗೂಗಲ್ ನಕ್ಷೆ`
                : `${selectedCrop.en} — All 23 Karnataka APMCs on Google Maps`}
            </span>
          </span>
          <span className="text-[11px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-md">
            {language === 'kn' ? `ಮೂಲ: ${farmerDistrict.kn}` : `Origin: ${farmerDistrict.en}`}
          </span>
        </div>

        {/* Map Type Switcher */}
        <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
          <Layers className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
          {(['roadmap', 'terrain', 'hybrid'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setMapTypeId(mode)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                mapTypeId === mode
                  ? 'bg-emerald-800 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {mode === 'hybrid' ? 'Satellite' : mode}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit height container required for Google Maps (CF2) */}
      <div className="w-full h-[460px] sm:h-[500px] rounded-2xl overflow-hidden border border-slate-300 shadow-md relative">
        <APIProvider apiKey={apiKey} language={language === 'kn' ? 'kn' : 'en'} region="IN">
          <GoogleMap
            defaultCenter={KARNATAKA_CENTER}
            defaultZoom={7}
            mapId="DEMO_MAP_ID"
            mapTypeId={mapTypeId}
            gestureHandling="greedy"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {/* Farmer Origin District Marker */}
            <AdvancedMarker
              position={{ lat: farmerDistrict.lat, lng: farmerDistrict.lng }}
              title={`Farm Origin: ${farmerDistrict.en}`}
              zIndex={40}
            >
              <div className="flex flex-col items-center">
                <div className="px-2 py-0.5 rounded-md bg-blue-700 text-white text-[10px] font-bold shadow-md border border-white whitespace-nowrap">
                  🚜 {language === 'kn' ? farmerDistrict.kn : farmerDistrict.en}
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-white shadow-sm -mt-0.5" />
              </div>
            </AdvancedMarker>

            {/* All 23 Karnataka APMC Mandi Markers */}
            {enrichedMandis.map((mandi) => {
              const isSelected = selectedMandiId === mandi.id;
              return (
                <AdvancedMarker
                  key={mandi.id}
                  position={{ lat: mandi.lat, lng: mandi.lng }}
                  title={`${mandi.nameEn} - ₹${mandi.ratePerKg}/kg`}
                  zIndex={isSelected ? 60 : mandi.isBestRate ? 50 : 20}
                  onClick={() => setSelectedMandiId(mandi.id)}
                >
                  <div
                    className={`cursor-pointer transition-transform hover:scale-110 flex flex-col items-center ${
                      isSelected ? 'scale-115' : ''
                    }`}
                  >
                    <div
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold shadow-md border flex items-center gap-1 whitespace-nowrap ${
                        mandi.isBestRate
                          ? 'bg-amber-400 text-emerald-950 border-emerald-900'
                          : isSelected
                          ? 'bg-emerald-900 text-amber-300 border-amber-300'
                          : 'bg-emerald-800 text-white border-white/80'
                      }`}
                    >
                      {mandi.isBestRate && <span>★</span>}
                      <span>₹{mandi.ratePerKg}</span>
                    </div>
                    <div
                      className={`w-2 h-2 rotate-45 -mt-1 ${
                        mandi.isBestRate ? 'bg-amber-400' : 'bg-emerald-800'
                      }`}
                    />
                  </div>
                </AdvancedMarker>
              );
            })}

            {/* Interactive InfoWindow on Marker Click */}
            {activeMandi && (
              <InfoWindow
                position={{ lat: activeMandi.lat, lng: activeMandi.lng }}
                onCloseClick={() => setSelectedMandiId(null)}
                pixelOffset={[0, -28]}
              >
                <div className="p-1 max-w-[260px] text-slate-900 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {activeMandi.isBestRate && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded uppercase mb-1">
                          <Award className="w-3 h-3" /> Top Karnataka Rate
                        </span>
                      )}
                      <h4 className="font-bold text-sm text-emerald-950 leading-tight">
                        {language === 'kn' ? activeMandi.nameKn : activeMandi.nameEn}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {language === 'kn' ? activeMandi.nameEn : activeMandi.nameKn}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 bg-emerald-50 rounded-lg p-2 border border-emerald-200 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">
                        {selectedCrop.glyph} {language === 'kn' ? selectedCrop.kn : selectedCrop.en}
                      </span>
                      <span className="font-mono font-bold text-emerald-900 text-sm">
                        ₹{activeMandi.ratePerKg}/kg
                      </span>
                      <span className="text-[10px] text-emerald-700 font-mono block">
                        ₹{activeMandi.ratePerQtl.toLocaleString()}/qtl
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">
                        {language === 'kn' ? 'ರಸ್ತೆ ದೂರ' : 'Road Distance'}
                      </span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {activeMandi.distanceKm} km
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        from {farmerDistrict.en}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <a
                      href={openDirectionsUrl(activeMandi)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{language === 'kn' ? 'ದಾರಿ ತೋರಿಸು' : 'Directions'}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>

                    {onSelectMandiForCalc && (
                      <button
                        type="button"
                        onClick={() => onSelectMandiForCalc(activeMandi.id, selectedCrop.id)}
                        className="flex-1 px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-amber-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Calculator className="w-3 h-3" />
                        <span>{language === 'kn' ? 'ನಿವ್ವಳ ಲೆಕ್ಕ' : 'Net Calc'}</span>
                      </button>
                    )}

                    {onNavigateToMandiDesk && (
                      <button
                        type="button"
                        onClick={() => onNavigateToMandiDesk(activeMandi.id, selectedCrop.id)}
                        className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <TrendingUp className="w-3 h-3 text-emerald-700" />
                        <span>{language === 'kn' ? 'ದರಗಳು' : 'Rates'}</span>
                      </button>
                    )}

                    {onSpeakText && (
                      <button
                        type="button"
                        onClick={() => {
                          const knMsg = `${activeMandi.nameKn} ಮಾರುಕಟ್ಟೆಯು ${farmerDistrict.kn} ದಿಂದ ಸುಮಾರು ${activeMandi.distanceKm} ಕಿಲೋಮೀಟರ್ ದೂರದಲ್ಲಿದೆ. ಇಲ್ಲಿ ${selectedCrop.kn} ದರ ಪ್ರತಿ ಕೆಜಿಗೆ ${activeMandi.ratePerKg} ರೂಪಾಯಿ ಇದೆ.`;
                          const enMsg = `${activeMandi.nameEn} is ${activeMandi.distanceKm} kilometers from ${farmerDistrict.en}. Current ${selectedCrop.en} rate is ${activeMandi.ratePerKg} rupees per kg.`;
                          onSpeakText(language === 'kn' ? knMsg : enMsg, language === 'kn' ? 'kn' : 'en');
                        }}
                        className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-lg cursor-pointer"
                        title="Listen"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
};
