import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { DISTRICTS, District } from '../data/raithaData';
import {
  getTaluksForDistrict,
  TalukInfo,
  VillageInfo,
} from '../data/karnatakaTaluks';
import {
  CloudSun,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  Thermometer,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Compass,
  Volume2,
  Pin,
  PinOff,
  Flame,
  MapPin,
  Navigation,
  Crosshair,
  Search,
  Check,
  ChevronDown,
  RefreshCw,
  Edit3,
  Save,
  BookmarkCheck,
  Sparkles
} from 'lucide-react';
import {
  WeatherEarlyWarning,
  PINNED_ALERTS_STORAGE_KEY,
  evaluateDistrictWeatherWarnings,
  getKarnatakaWideThreatRadar
} from '../utils/weatherAlerts';

export const FARM_LOCATION_STORAGE_KEY = 'raitha_weather_location_v2';

export interface FarmWeatherLocation {
  districtId: string;
  districtEn: string;
  districtKn: string;
  talukId: string;
  talukEn: string;
  talukKn: string;
  villageName: string;
  lat: number;
  lng: number;
  isGpsDetected?: boolean;
}

interface WeatherAdvisoryProps {
  farmerDistrictId: string;
  setFarmerDistrictId: (districtId: string) => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

interface WeatherData {
  currentTemp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitationMm: number;
  rainProbability: number;
  weatherCode: number;
  dailyForecast: {
    date: string;
    dayName: string;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
    code: number;
  }[];
}

export const WeatherAdvisory: React.FC<WeatherAdvisoryProps> = ({
  farmerDistrictId,
  setFarmerDistrictId,
  onSpeakText,
}) => {
  const { language, t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLiveWeather, setIsLiveWeather] = useState(false);
  const [weatherUpdatedAt, setWeatherUpdatedAt] = useState<string>('');
  const [weatherRefreshTick, setWeatherRefreshTick] = useState(0);

  // Initialize Farm Location:
  // Priority 1: localStorage ('raitha_weather_location_v2')
  // Priority 2: User profile location if logged in
  // Priority 3: Current farmerDistrictId or Kolar default
  const [farmLocation, setFarmLocation] = useState<FarmWeatherLocation>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(FARM_LOCATION_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as FarmWeatherLocation;
          if (parsed && parsed.districtId && parsed.talukId && parsed.villageName) {
            return parsed;
          }
        }
      }
    } catch {
      // ignore
    }

    // Check user profile location
    if (user?.districtId) {
      const uDist = DISTRICTS.find((d) => d.id === user.districtId) || DISTRICTS[0];
      const taluks = getTaluksForDistrict(uDist.id, uDist.en, uDist.kn, uDist.lat, uDist.lng);
      const firstTaluk = taluks[0];
      const village = user.talukVillage && user.talukVillage !== 'Karnataka'
        ? user.talukVillage.split(',')[0].trim()
        : (firstTaluk.villages[0]?.en || `${firstTaluk.en} Grama`);
      return {
        districtId: uDist.id,
        districtEn: uDist.en,
        districtKn: uDist.kn,
        talukId: firstTaluk.id,
        talukEn: firstTaluk.en,
        talukKn: firstTaluk.kn,
        villageName: village,
        lat: firstTaluk.lat,
        lng: firstTaluk.lng,
        isGpsDetected: false,
      };
    }

    const defaultDist = DISTRICTS.find((d) => d.id === farmerDistrictId) || DISTRICTS.find((d) => d.id === 'kolar') || DISTRICTS[0];
    const taluks = getTaluksForDistrict(defaultDist.id, defaultDist.en, defaultDist.kn, defaultDist.lat, defaultDist.lng);
    const firstTaluk = taluks[0];
    const firstVillage = firstTaluk.villages[0] || {
      id: `${firstTaluk.id}-v1`,
      en: `${firstTaluk.en} Grama`,
      kn: `${firstTaluk.kn} ಗ್ರಾಮ`,
      lat: firstTaluk.lat,
      lng: firstTaluk.lng,
    };
    return {
      districtId: defaultDist.id,
      districtEn: defaultDist.en,
      districtKn: defaultDist.kn,
      talukId: firstTaluk.id,
      talukEn: firstTaluk.en,
      talukKn: firstTaluk.kn,
      villageName: language === 'kn' ? firstVillage.kn : firstVillage.en,
      lat: firstVillage.lat,
      lng: firstVillage.lng,
      isGpsDetected: false,
    };
  });

  // UI state for location picker modal/panel
  const [isLocationSelectorOpen, setIsLocationSelectorOpen] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);

  // Form states inside location selector
  const [formDistId, setFormDistId] = useState(farmLocation.districtId);
  const [formTalukId, setFormTalukId] = useState(farmLocation.talukId);
  const [formVillageInput, setFormVillageInput] = useState(farmLocation.villageName);
  const [locationSuccessMsg, setLocationSuccessMsg] = useState('');

  // Keep form inputs synchronized when farmLocation updates
  useEffect(() => {
    setFormDistId(farmLocation.districtId);
    setFormTalukId(farmLocation.talukId);
    setFormVillageInput(farmLocation.villageName);
  }, [farmLocation]);

  // Sync farmLocation when parent farmerDistrictId changes from Home/Mandi
  useEffect(() => {
    if (farmerDistrictId && farmerDistrictId !== farmLocation.districtId) {
      const d = DISTRICTS.find((item) => item.id === farmerDistrictId);
      if (d) {
        const taluks = getTaluksForDistrict(d.id, d.en, d.kn, d.lat, d.lng);
        const firstT = taluks[0];
        const firstV = firstT.villages[0] || {
          id: `${firstT.id}-v1`,
          en: `${firstT.en} Grama`,
          kn: `${firstT.kn} ಗ್ರಾಮ`,
          lat: firstT.lat,
          lng: firstT.lng,
        };
        const syncedLoc: FarmWeatherLocation = {
          districtId: d.id,
          districtEn: d.en,
          districtKn: d.kn,
          talukId: firstT.id,
          talukEn: firstT.en,
          talukKn: firstT.kn,
          villageName: language === 'kn' ? firstV.kn : firstV.en,
          lat: firstV.lat,
          lng: firstV.lng,
          isGpsDetected: false,
        };
        setFarmLocation(syncedLoc);
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(FARM_LOCATION_STORAGE_KEY, JSON.stringify(syncedLoc));
          }
        } catch {
          // ignore
        }
      }
    }
  }, [farmerDistrictId]);

  // Sync available taluks for currently selected form district
  const selectedFormDist = DISTRICTS.find((d) => d.id === formDistId) || DISTRICTS[0];
  const formTaluks = React.useMemo(() => {
    return getTaluksForDistrict(
      selectedFormDist.id,
      selectedFormDist.en,
      selectedFormDist.kn,
      selectedFormDist.lat,
      selectedFormDist.lng
    );
  }, [selectedFormDist]);

  const selectedFormTaluk = formTaluks.find((t) => t.id === formTalukId) || formTaluks[0];

  // When form district changes, reset taluk and village
  const handleFormDistrictChange = (newDistId: string) => {
    setFormDistId(newDistId);
    const d = DISTRICTS.find((item) => item.id === newDistId) || DISTRICTS[0];
    const newTaluks = getTaluksForDistrict(d.id, d.en, d.kn, d.lat, d.lng);
    const initialTaluk = newTaluks[0];
    setFormTalukId(initialTaluk.id);
    const initialVillage = initialTaluk.villages[0]?.en || `${initialTaluk.en} Grama`;
    setFormVillageInput(initialVillage);
  };

  // When form taluk changes, update default village
  const handleFormTalukChange = (newTalukId: string) => {
    setFormTalukId(newTalukId);
    const taluk = formTaluks.find((t) => t.id === newTalukId);
    if (taluk && taluk.villages.length > 0) {
      setFormVillageInput(taluk.villages[0].en);
    } else if (taluk) {
      setFormVillageInput(`${taluk.en} Grama`);
    }
  };

  // Apply location form changes
  const handleApplyLocation = () => {
    const d = DISTRICTS.find((item) => item.id === formDistId) || DISTRICTS[0];
    const taluk = formTaluks.find((t) => t.id === formTalukId) || formTaluks[0];
    
    // Check if entered village matches a known village for exact lat/lng
    const matchedVillage = taluk.villages.find(
      (v) => v.en.toLowerCase() === formVillageInput.trim().toLowerCase() ||
             v.kn === formVillageInput.trim()
    );

    const lat = matchedVillage ? matchedVillage.lat : taluk.lat;
    const lng = matchedVillage ? matchedVillage.lng : taluk.lng;

    const newLocation: FarmWeatherLocation = {
      districtId: d.id,
      districtEn: d.en,
      districtKn: d.kn,
      talukId: taluk.id,
      talukEn: taluk.en,
      talukKn: taluk.kn,
      villageName: formVillageInput.trim() || `${taluk.en} Grama`,
      lat,
      lng,
      isGpsDetected: false,
    };

    setFarmLocation(newLocation);
    setFarmerDistrictId(d.id);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(FARM_LOCATION_STORAGE_KEY, JSON.stringify(newLocation));
      }
    } catch {
      // ignore
    }

    if (user && updateProfile) {
      updateProfile({
        districtId: d.id,
        talukVillage: `${newLocation.villageName}, ${newLocation.talukEn}`,
      });
    }

    setLocationSuccessMsg(
      language === 'kn'
        ? 'ಸ್ಥಳವನ್ನು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ!'
        : 'Farm location saved to your profile & remembered!'
    );
    setTimeout(() => {
      setLocationSuccessMsg('');
      setIsLocationSelectorOpen(false);
    }, 1200);
  };

  // GPS auto-detection handler
  const handleDetectFarmGPS = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert(language === 'kn' ? 'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಜಿಪಿಎಸ್ ಲಭ್ಯವಿಲ್ಲ' : 'GPS Geolocation is not available in your browser.');
      return;
    }

    setIsLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        // Find nearest Karnataka district
        let closestDist = DISTRICTS[0];
        let minDist = 999999;
        DISTRICTS.forEach((d) => {
          const dist = Math.hypot(d.lat - latitude, d.lng - longitude);
          if (dist < minDist) {
            minDist = dist;
            closestDist = d;
          }
        });

        // Find nearest taluk
        const taluks = getTaluksForDistrict(closestDist.id, closestDist.en, closestDist.kn, closestDist.lat, closestDist.lng);
        let closestTaluk = taluks[0];
        let minTalukDist = 999999;
        taluks.forEach((t) => {
          const dist = Math.hypot(t.lat - latitude, t.lng - longitude);
          if (dist < minTalukDist) {
            minTalukDist = dist;
            closestTaluk = t;
          }
        });

        const newLocation: FarmWeatherLocation = {
          districtId: closestDist.id,
          districtEn: closestDist.en,
          districtKn: closestDist.kn,
          talukId: closestTaluk.id,
          talukEn: closestTaluk.en,
          talukKn: closestTaluk.kn,
          villageName: `${closestTaluk.en} Farm (GPS)`,
          lat: Number(latitude.toFixed(4)),
          lng: Number(longitude.toFixed(4)),
          isGpsDetected: true,
        };

        setFarmLocation(newLocation);
        setFarmerDistrictId(closestDist.id);
        setFormDistId(closestDist.id);
        setFormTalukId(closestTaluk.id);
        setFormVillageInput(newLocation.villageName);

        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(FARM_LOCATION_STORAGE_KEY, JSON.stringify(newLocation));
          }
        } catch {
          // ignore
        }

        if (user && updateProfile) {
          updateProfile({
            districtId: closestDist.id,
            talukVillage: `${newLocation.villageName}, ${closestTaluk.en}`,
          });
        }

        setIsLocatingGps(false);
        setLocationSuccessMsg(
          language === 'kn'
            ? 'ಲೈವ್ ಜಿಪಿಎಸ್ ಸ್ಥಳ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ!'
            : 'Live Farm GPS coordinates locked & saved to profile!'
        );
        setTimeout(() => {
          setLocationSuccessMsg('');
          setIsLocationSelectorOpen(false);
        }, 1200);
      },
      (err) => {
        console.warn('GPS location error:', err);
        setIsLocatingGps(false);
        alert(language === 'kn' ? 'ಜಿಪಿಎಸ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.' : 'Could not lock GPS location. Please manually choose District, Taluk and Village.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const selectedDistrict = DISTRICTS.find((d) => d.id === farmLocation.districtId) || DISTRICTS[0];

  // Fetch real-time village-level live weather via server proxy with direct Open-Meteo fallback
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const fetchWeather = async () => {
      const parseAndApply = (data: any) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const daily = data.daily.time.slice(0, 7).map((timeStr: string, idx: number) => {
          const dateObj = new Date(timeStr);
          return {
            date: timeStr,
            dayName: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : days[dateObj.getDay()],
            maxTemp: Math.round(data.daily.temperature_2m_max[idx]),
            minTemp: Math.round(data.daily.temperature_2m_min[idx]),
            rainProb: Math.round(data.daily.precipitation_probability_max?.[idx] || 0),
            code: data.daily.weather_code[idx],
          };
        });

        const rawFeelsLike =
          typeof data.current.apparent_temperature === 'number'
            ? data.current.apparent_temperature
            : data.current.temperature_2m + (data.current.relative_humidity_2m > 60 ? 2 : 0);

        setWeatherData({
          currentTemp: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(rawFeelsLike),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          precipitationMm: Number(data.current.precipitation || 0),
          rainProbability: daily[0]?.rainProb ?? 0,
          weatherCode: data.current.weather_code,
          dailyForecast: daily,
        });
        setIsLiveWeather(true);
        setWeatherUpdatedAt(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        setLoading(false);
      };

      try {
        const proxyRes = await fetch(
          `/api/weather/live?lat=${farmLocation.lat}&lng=${farmLocation.lng}&_t=${Date.now()}`,
          { cache: 'no-store' }
        );
        if (proxyRes.ok) {
          const proxyData = await proxyRes.json();
          if (isMounted && proxyData?.current && proxyData?.daily) {
            parseAndApply(proxyData);
            return;
          }
        }
      } catch {
        // try direct browser fetch next
      }

      try {
        const directUrl = `https://api.open-meteo.com/v1/forecast?latitude=${farmLocation.lat}&longitude=${farmLocation.lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata`;
        const res = await fetch(directUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error('Network error');
        const data = await res.json();
        if (isMounted && data.current && data.daily) {
          parseAndApply(data);
          return;
        }
      } catch {
        // Fallback to Karnataka climatological baseline with real current dates
      }

      if (isMounted) {
        const baseTemp = farmLocation.lat > 15 ? 32 : farmLocation.lat < 13 ? 28 : 30;
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const now = new Date();
        const daily = Array.from({ length: 7 }, (_, idx) => {
          const d = new Date(now);
          d.setDate(now.getDate() + idx);
          return {
            date: d.toISOString().slice(0, 10),
            dayName: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : days[d.getDay()],
            maxTemp: baseTemp + (idx % 3 === 1 ? 1 : 0),
            minTemp: baseTemp - 11 + (idx % 2),
            rainProb: idx === 3 ? 35 : 15,
            code: idx === 3 ? 3 : 1,
          };
        });

        setWeatherData({
          currentTemp: baseTemp,
          feelsLike: baseTemp + 2,
          humidity: 62,
          windSpeed: 14,
          precipitationMm: 0,
          rainProbability: 15,
          weatherCode: 1,
          dailyForecast: daily,
        });
        setIsLiveWeather(false);
        setWeatherUpdatedAt(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        setLoading(false);
      }
    };

    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, [farmLocation.lat, farmLocation.lng, weatherRefreshTick]);

  const getWeatherDescription = (code: number) => {
    if (code === 0) return 'Clear Skies & Sunny (ಸ್ವಚ್ಛ ಆಕಾಶ)';
    if (code >= 1 && code <= 3) return 'Partly Cloudy (ಭಾಗಶಃ ಮೋಡ)';
    if (code >= 51 && code <= 67) return 'Light Rain / Drizzle (ಮಳೆ ಜಿಟಿಜಿಟಿ)';
    if (code >= 71) return 'Thunderstorm & Showers (ಗುಡುಗು ಸಹಿತ ಮಳೆ)';
    return 'Normal Climatology';
  };

  const isSpraySafe = (weatherData?.windSpeed || 0) < 18 && (weatherData?.rainProbability || 0) < 40;
  const isSunDryingSafe = (weatherData?.rainProbability || 0) < 25;

  // Pinned alerts state synchronized with localStorage
  const [pinnedAlertIds, setPinnedAlertIds] = useState<string[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(PINNED_ALERTS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch {
      // fallback
    }
    return ['chikkamagaluru_frost', 'dakshina_kannada_heavy_rain'];
  });

  const togglePin = (alertId: string) => {
    setPinnedAlertIds((prev) => {
      const next = prev.includes(alertId) ? prev.filter((id) => id !== alertId) : [...prev, alertId];
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(PINNED_ALERTS_STORAGE_KEY, JSON.stringify(next));
        }
      } catch {
        // storage error
      }
      return next;
    });
  };

  // Live evaluated warnings for the current district
  const currentDistrictAlerts = React.useMemo(() => {
    if (!weatherData) return [];
    const minT = weatherData.dailyForecast[0]?.minTemp ?? 18;
    const maxT = weatherData.dailyForecast[0]?.maxTemp ?? 30;
    return evaluateDistrictWeatherWarnings(
      selectedDistrict,
      weatherData.currentTemp,
      minT,
      maxT,
      weatherData.rainProbability,
      weatherData.precipitationMm,
      weatherData.windSpeed
    );
  }, [selectedDistrict, weatherData]);

  // Full 31-district regional threat radar
  const allStateThreats = React.useMemo(() => getKarnatakaWideThreatRadar(), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Microclimate Location Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
              <CloudSun className="w-4 h-4" />
              <span>Karnataka Agricultural Climatology (ಕರ್ನಾಟಕ ಕೃಷಿ ಹವಾಮಾನ ಕೇಂದ್ರ)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
              {language === 'kn' ? 'ಗ್ರಾಮ ಮಟ್ಟದ ನಿಖರ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳು' : 'Hyper-Local Village Weather & Advisory'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {language === 'kn'
                ? 'ನಿಮ್ಮ ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮದ ನಿಖರ ಮೈಕ್ರೋ-ಕ್ಲೈಮೇಟ್ ಹವಾಮಾನ ಮಾಹಿತಿ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು.'
                : 'Live farm microclimate forecasts tailored to your exact District, Taluk, and Village.'}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setWeatherRefreshTick((n) => n + 1)}
              disabled={loading}
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-800 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-60"
              title="Fetch latest live weather now"
            >
              <RefreshCw className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? (language === 'kn' ? 'ತರುತ್ತಿದೆ...' : 'Refreshing...') : (language === 'kn' ? 'ಲೈವ್ ನವೀಕರಿಸಿ' : 'Live Refresh')}</span>
            </button>

            <button
              onClick={() => setIsLocationSelectorOpen(!isLocationSelectorOpen)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer border shadow-xs ${
                isLocationSelectorOpen
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-md ring-2 ring-emerald-600/30'
                  : 'bg-white hover:bg-emerald-50 text-emerald-900 border-emerald-300'
              }`}
            >
              <Edit3 className="w-4 h-4 text-emerald-600" />
              <span>{language === 'kn' ? 'ಸ್ಥಳ ಬದಲಿಸಿ (Change Location)' : 'Change Village / Taluk'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isLocationSelectorOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={handleDetectFarmGPS}
              disabled={isLocatingGps}
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 hover:bg-amber-300 text-emerald-950 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs border border-amber-500 disabled:opacity-50"
              title="Detect farm coordinates via device GPS"
            >
              <Crosshair className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
              <span>{isLocatingGps ? (language === 'kn' ? 'ಗುರುತಿಸಲಾಗುತ್ತಿದೆ...' : 'Locating...') : (language === 'kn' ? 'ಲೈವ್ ಜಿಪಿಎಸ್' : 'Farm GPS')}</span>
            </button>
          </div>
        </div>

        {/* Current Active Location Breadcrumb Card */}
        <div className="bg-gradient-to-r from-emerald-50 via-sky-50 to-amber-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MapPin className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  {language === 'kn' ? 'ನಿಮ್ಮ ನಿಖರ ಕೃಷಿ ಸ್ಥಳ:' : 'Active Farm Location:'}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${farmLocation.isGpsDetected ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'}`}>
                  {farmLocation.isGpsDetected ? '🎯 Live GPS Locked' : '🌾 Village Station'}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                  <BookmarkCheck className="w-3 h-3 text-emerald-700" />
                  <span>{language === 'kn' ? 'ಸ್ಥಳ ಉಳಿಸಲಾಗಿದೆ (Auto-Remembered)' : 'Remembered Location'}</span>
                </span>
              </div>
              <div className="text-base sm:text-lg font-bold text-slate-900 font-display flex items-center gap-1.5 flex-wrap">
                <span className="text-emerald-900 font-extrabold">{farmLocation.villageName}</span>
                <span className="text-slate-400">/</span>
                <span className="text-slate-800">{language === 'kn' ? farmLocation.talukKn : farmLocation.talukEn} {language === 'kn' ? 'ತಾಲೂಕು' : 'Taluk'}</span>
                <span className="text-slate-400">/</span>
                <span className="text-slate-700">{language === 'kn' ? farmLocation.districtKn : farmLocation.districtEn} {language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center font-mono text-xs text-slate-600 bg-white/80 px-3 py-1.5 rounded-lg border border-slate-200">
            <Navigation className="w-3.5 h-3.5 text-sky-600" />
            <span>{farmLocation.lat.toFixed(3)}°N, {farmLocation.lng.toFixed(3)}°E</span>
          </div>
        </div>

        {/* Success Alert Banner */}
        {locationSuccessMsg && (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-fade-in shadow-xs">
            <Check className="w-4 h-4 text-emerald-700" />
            <span>{locationSuccessMsg}</span>
          </div>
        )}

        {/* Collapsible 3-Tier Location Selector Panel */}
        {isLocationSelectorOpen && (
          <div className="bg-white border-2 border-emerald-600/40 rounded-3xl p-5 sm:p-6 shadow-lg space-y-5 animate-fade-in">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-700" />
                  <span>{language === 'kn' ? 'ಹೊಸ ಸ್ಥಳ ಆಯ್ಕೆ: ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮ' : 'Select Farm Location: District, Taluk & Village'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'kn'
                    ? 'ನಿಮ್ಮ ಜಮೀನಿನ ನಿಖರ ಮೈಕ್ರೋ-ಕ್ಲೈಮೇಟ್ ಹವಾಮಾನ ಪಡೆಯಲು ಕ್ರಮವಾಗಿ ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮವನ್ನು ನಮೂದಿಸಿ.'
                    : 'Select your District and Taluk, then choose or enter your Village for precision farm forecasts.'}
                </p>
              </div>
              <button
                onClick={() => setIsLocationSelectorOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-md cursor-pointer"
              >
                ✕ {language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
              </button>
            </div>

            {/* Persistence Guarantee Notice */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 sm:p-4 flex items-start sm:items-center gap-3 text-xs text-emerald-950">
              <div className="w-8 h-8 rounded-xl bg-emerald-200/80 text-emerald-800 flex items-center justify-center shrink-0">
                <BookmarkCheck className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-emerald-900 block">
                  {language === 'kn' ? 'ಸ್ವಯಂಚಾಲಿತ ಸ್ಥಳ ಉಳಿಕೆ ಸಕ್ರಿಯವಾಗಿದೆ (Auto-Save Active)' : 'Automatic Location Memory Active'}
                </span>
                <p className="text-emerald-800 text-[11px] sm:text-xs">
                  {language === 'kn'
                    ? 'ನೀವು ಇಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡುವ ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮವನ್ನು ನಿಮ್ಮ ಸಾಧನ ಹಾಗೂ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ನೆನಪಿನಲ್ಲಿಡಲಾಗುತ್ತದೆ. ಮುಂದಿನ ಬಾರಿ ತೆರೆದಾಗ ಮರು-ನಮೂದಿಸುವ ಅಗತ್ಯವಿಲ್ಲ.'
                    : 'The District, Taluk, and Village you select here are remembered in local storage & your farmer profile. You will never need to re-enter them.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Step 1: District Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'kn' ? '೧. ಜಿಲ್ಲೆ ಆಯ್ಕೆ ಮಾಡಿ (District)' : '1. Select District'}
                </label>
                <select
                  value={formDistId}
                  onChange={(e) => handleFormDistrictChange(e.target.value)}
                  className="w-full text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-hidden"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {language === 'kn' ? d.kn : d.en} ({d.lat.toFixed(2)}°N, {d.lng.toFixed(2)}°E)
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 block">
                  {language === 'kn' ? 'ಕರ್ನಾಟಕದ ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳು ಲಭ್ಯ' : 'All 31 Karnataka districts available'}
                </span>
              </div>

              {/* Step 2: Taluk Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'kn' ? '೨. ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ (Taluk)' : '2. Select Taluk'}
                </label>
                <select
                  value={formTalukId}
                  onChange={(e) => handleFormTalukChange(e.target.value)}
                  className="w-full text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-hidden"
                >
                  {formTaluks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {language === 'kn' ? t.kn : t.en}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-500 block">
                  {formTaluks.length} {language === 'kn' ? 'ತಾಲೂಕುಗಳು ಲಭ್ಯ' : 'Taluks found in this district'}
                </span>
              </div>

              {/* Step 3: Village / Hobli Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'kn' ? '೩. ಗ್ರಾಮ / ಹೊಬಳಿ (Village)' : '3. Village or Hobli'}
                </label>
                <input
                  type="text"
                  value={formVillageInput}
                  onChange={(e) => setFormVillageInput(e.target.value)}
                  placeholder={language === 'kn' ? 'ಗ್ರಾಮದ ಹೆಸರು ಬರೆಯಿರಿ...' : 'Type or pick village name...'}
                  className="w-full text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-hidden"
                />
                <span className="text-[11px] text-slate-500 block">
                  {language === 'kn' ? 'ಕಸ್ಟಮ್ ಗ್ರಾಮದ ಹೆಸರು ಬರೆಯಬಹುದು' : 'Type custom village or pick below'}
                </span>
              </div>
            </div>

            {/* Quick Village Selection Chips */}
            {selectedFormTaluk && selectedFormTaluk.villages && selectedFormTaluk.villages.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  {language === 'kn' ? 'ಈ ತಾಲೂಕಿನ ಪ್ರಮುಖ ಕೃಷಿ ಗ್ರಾಮಗಳು (ಕ್ಲಿಕ್ ಮಾಡಿ):' : 'Key Agricultural Villages in this Taluk (Click to select):'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedFormTaluk.villages.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setFormVillageInput(language === 'kn' ? v.kn : v.en)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                        formVillageInput.trim().toLowerCase() === v.en.toLowerCase() || formVillageInput.trim() === v.kn
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                      }`}
                    >
                      {language === 'kn' ? v.kn : v.en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDetectFarmGPS}
                disabled={isLocatingGps}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-2 cursor-pointer border border-slate-300"
              >
                <Crosshair className={`w-4 h-4 text-emerald-700 ${isLocatingGps ? 'animate-spin' : ''}`} />
                <span>{language === 'kn' ? 'ನನ್ನ ಜಮೀನಿನ ಜಿಪಿಎಸ್ ಬಳಸಿ' : 'Use My Farm GPS'}</span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsLocationSelectorOpen(false)}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {language === 'kn' ? 'ರದ್ದು' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleApplyLocation}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'kn' ? 'ಗ್ರಾಮದ ಹವಾಮಾನ ಪಡೆಯಿರಿ' : 'Get Village Weather'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EARLY WARNING SYSTEM (EWS) ACTIVE THREAT BANNER */}
      {currentDistrictAlerts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <span>{language === 'kn' ? 'ತುರ್ತು ಹವಾಮಾನ ಮುನ್ನೆಚ್ಚರಿಕೆ (Early Warning System)' : 'District Early Warning System (EWS)'}</span>
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full animate-pulse">
              Active Hazard
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentDistrictAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border-2 ${alert.colorBorder} ${alert.colorBg} shadow-xs flex flex-col justify-between space-y-3`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{alert.icon}</span>
                    <div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider text-white px-2 py-0.5 rounded-full ${alert.accentBg}`}>
                        {language === 'kn' ? alert.badgeKn : alert.badgeEn}
                      </span>
                      <h3 className={`text-sm font-bold ${alert.colorText} mt-1`}>
                        {language === 'kn' ? alert.titleKn : alert.titleEn}
                      </h3>
                    </div>
                  </div>

                  {/* Pin toggle button */}
                  <button
                    onClick={() => togglePin(alert.id)}
                    className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                      pinnedAlertIds.includes(alert.id)
                        ? 'bg-amber-400 text-emerald-950 border-amber-500 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                    title={pinnedAlertIds.includes(alert.id) ? 'Unpin from Home' : 'Pin to Home Dashboard'}
                  >
                    {pinnedAlertIds.includes(alert.id) ? (
                      <>
                        <Pin className="w-3.5 h-3.5 fill-current" />
                        <span className="text-[10px] font-bold">{language === 'kn' ? 'ಪಿನ್ ಆಗಿದೆ' : 'Pinned'}</span>
                      </>
                    ) : (
                      <>
                        <Pin className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold">{language === 'kn' ? 'ಪಿನ್ ಮಾಡಿ' : 'Pin to Home'}</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  <strong>{language === 'kn' ? 'ತುರ್ತು ಕ್ರಮ:' : 'Prescription:'}</strong>{' '}
                  {language === 'kn' ? alert.actionAdviceKn : alert.actionAdviceEn}
                </p>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-mono">
                  <span className="font-bold text-slate-700">{alert.metricLabel}</span>
                  <span className="text-slate-500">{selectedDistrict.kn} District</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Weather Card */}
      {weatherData && (
        <div className="bg-gradient-to-br from-sky-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-sky-800/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-sky-200 text-xs font-semibold backdrop-blur-xs border border-white/10">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="font-bold text-white">
                    {farmLocation.villageName}
                  </span>
                  <span className="text-sky-300">
                    ({language === 'kn' ? farmLocation.talukKn : farmLocation.talukEn}, {language === 'kn' ? farmLocation.districtKn : farmLocation.districtEn})
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono">
                    {farmLocation.lat.toFixed(2)}°N, {farmLocation.lng.toFixed(2)}°E
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    isLiveWeather
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isLiveWeather ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  <span>
                    {isLiveWeather
                      ? `LIVE${weatherUpdatedAt ? ` · ${weatherUpdatedAt}` : ''}`
                      : 'Climatology Model'}
                  </span>
                </span>

                {onSpeakText && (
                  <button
                    onClick={() => {
                      const knText = `ನಮಸ್ಕಾರ ಗೌಡ್ರೇ! ನಮ್ಮ ${farmLocation.villageName} ಗ್ರಾಮ, ${farmLocation.talukKn} ತಾಲೂಕು, ${farmLocation.districtKn} ಜಿಲ್ಲೆಯಲ್ಲಿ ಇವತ್ತು ${weatherData.currentTemp} ಡಿಗ್ರಿ ಬಿಸಿಲಿದೆ. ಗಾಳಿಯ ತೇವಾಂಶ ಶೇಕಡಾ ${weatherData.humidity} ಹಾಗೂ ಮಳೆಯ ಸಾಧ್ಯತೆ ಶೇಕಡಾ ${weatherData.rainProbability} ಇದೆ. ${isSpraySafe ? 'ಔಷಧಿ ಸಿಂಪಡಣೆ ಮಾಡಲು ಇವತ್ತು ಸೂಕ್ತವಾದ ಸಮಯ ಅಣ್ಣಾವ್ರೇ, ನಿರಾಳವಾಗಿ ಹೊಲದ ಕೆಲಸ ಮಾಡಿಕೊಳ್ಳಿ.' : 'ಅಣ್ಣಾವ್ರೇ, ಗಾಳಿಯ ವೇಗ ಮತ್ತು ಮಳೆ ಸಂಭವ ಇರೋದ್ರಿಂದ ಇವತ್ತು ಕ್ರಿಮಿನಾಶಕ ಸಿಂಪಡಿಸಬೇಡಿ, ನಾಳೆಗೆ ಮುಂದೂಡುವುದು ಒಳ್ಳೆಯದು.'} ಹುಷಾರಾಗಿರಿ ಅಣ್ಣಾವ್ರೇ!`;
                      const enText = `Namaskara Gowdre! In ${farmLocation.villageName} village, ${farmLocation.talukEn} taluk, ${farmLocation.districtEn} district, temperature is ${weatherData.currentTemp} degrees Celsius with ${weatherData.humidity} percent humidity and ${weatherData.rainProbability} percent rain probability. ${isSpraySafe ? 'Conditions are fully favorable for foliar spraying today Annavre.' : 'Postpone pesticide spraying today due to wind and rainfall Annavre.'} Stay safe!`;
                      onSpeakText(language === 'kn' ? knText : enText, language === 'kn' ? 'kn' : 'en');
                    }}
                    className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer active:scale-95"
                    title="Listen to village microclimate advisory in Kannada"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-emerald-950" />
                    <span>{language === 'kn' ? 'ಗ್ರಾಮದ ಹವಾಮಾನ ಕೇಳಿ' : 'Listen Village Advisory'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-baseline gap-4">
                <span className="text-6xl sm:text-7xl font-bold font-mono tracking-tight text-white tabular-nums">
                  {weatherData.currentTemp}°C
                </span>
                <div>
                  <span className="text-sm font-medium text-sky-200 block">
                    Feels like {weatherData.feelsLike}°C
                  </span>
                  <span className="text-xs font-semibold text-amber-300 block mt-0.5">
                    {getWeatherDescription(weatherData.weatherCode)}
                  </span>
                </div>
              </div>
            </div>

            {/* Microclimate 4-grid metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs text-sky-200 mb-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t('wx.humidity', 'Humidity')}</span>
                </div>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {weatherData.humidity}%
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs text-sky-200 mb-1">
                  <Wind className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{t('wx.windSpeed', 'Wind Speed')}</span>
                </div>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {weatherData.windSpeed} km/h
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs text-sky-200 mb-1">
                  <CloudRain className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t('wx.rainChance', 'Rain Chance')}</span>
                </div>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {weatherData.rainProbability}%
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs text-sky-200 mb-1">
                  <Thermometer className="w-3.5 h-3.5 text-rose-300" />
                  <span>Expected Rain</span>
                </div>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {weatherData.precipitationMm} mm
                </span>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Strip */}
          <div className="mt-8 pt-6 border-t border-white/15">
            <span className="text-xs font-semibold text-sky-200 uppercase tracking-wider block mb-3">
              7-Day District Forecast (ಮುಂದಿನ 7 ದಿನಗಳ ಹವಾಮಾನ)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {weatherData.dailyForecast.map((day, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-white/15 border-amber-300/60 ring-1 ring-amber-300/30'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="text-xs font-bold text-white block mb-1">
                    {day.dayName}
                  </span>
                  <div className="text-lg mb-1">
                    {day.rainProb > 40 ? '🌧️' : day.rainProb > 20 ? '⛅' : '☀️'}
                  </div>
                  <div className="text-xs font-mono font-bold text-white">
                    {day.maxTemp}° / <span className="text-slate-300 font-normal">{day.minTemp}°</span>
                  </div>
                  <span className="text-[10px] text-sky-200 mt-0.5 block">
                    💧 {day.rainProb}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Karnataka Agro Advisories (Krishi Salahegalu) */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 font-display">
          {language === 'kn' ? 'ಕೃಷಿ ಸಲಹೆಗಳು (Agro-Advisories)' : 'Karnataka Agricultural Advisories'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Advisory 1: Chemical & Biological Spraying Window */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-start gap-4">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isSpraySafe ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isSpraySafe ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">Foliar Spraying Window</h3>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                    isSpraySafe
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isSpraySafe ? 'SAFE WINDOW' : 'DELAY SPRAY'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isSpraySafe
                  ? 'Wind speed is below 18 km/h with low rain probability. Safe for Neem oil, Trichoderma, or micronutrient spraying between 07:00 AM - 10:00 AM.'
                  : 'High wind or rain probability detected. Avoid foliar chemical spraying to prevent pesticide drift and chemical run-off wash.'}
              </p>
            </div>
          </div>

          {/* Advisory 2: Sun-Drying & Harvest Protection */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-start gap-4">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isSunDryingSafe ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {isSunDryingSafe ? <CheckCircle className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">Sun-Drying & Grain Protection</h3>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                    isSunDryingSafe
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {isSunDryingSafe ? 'OPTIMAL' : 'COVER HARVEST'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isSunDryingSafe
                  ? 'Clear skies suitable for drying ragi, maize, and copra in farm yards. Ensure grain moisture reaches below 12% before gunny bagging.'
                  : 'Rain clouds anticipated in the region. Keep tarpaulins ready to cover open thrashing floors and harvested vegetable crates.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 31-DISTRICT REGIONAL THREAT RADAR */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-display flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-800" />
              <span>{language === 'kn' ? 'ಕರ್ನಾಟಕದ 31 ಜಿಲ್ಲೆಗಳ ಹವಾಮಾನ ರಾಡಾರ್' : 'Karnataka 31-District Threat Radar'}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'kn'
                ? 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳ ತುರ್ತು ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ಹೋಮ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಪಿನ್ ಮಾಡಿ.'
                : 'Monitor active severe weather alerts across all 31 districts and pin them to your home dashboard.'}
            </p>
          </div>

          <span className="text-xs font-bold text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full w-max">
            {allStateThreats.length} {language === 'kn' ? 'ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ' : 'Threats Active Statewide'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {allStateThreats.map((threat) => {
            const isPinned = pinnedAlertIds.includes(threat.id);
            const isSelected = threat.districtId === farmerDistrictId;

            return (
              <div
                key={threat.id}
                className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  isSelected ? 'ring-2 ring-emerald-800 shadow-md' : 'shadow-2xs hover:shadow-xs'
                } ${threat.colorBorder} ${threat.colorBg}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{threat.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        {threat.districtKn} ({threat.districtEn})
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider text-white px-1.5 py-0.2 rounded ${threat.accentBg}`}>
                        {language === 'kn' ? threat.badgeKn : threat.badgeEn}
                      </span>
                    </div>
                  </div>

                  {/* Pin toggle button */}
                  <button
                    onClick={() => togglePin(threat.id)}
                    className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer border ${
                      isPinned
                        ? 'bg-amber-400 text-emerald-950 border-amber-500 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                    title={isPinned ? 'Unpin from Home' : 'Pin to Home Dashboard'}
                  >
                    {isPinned ? <Pin className="w-3.5 h-3.5 fill-current" /> : <Pin className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="space-y-1 mb-2">
                  <h4 className={`text-xs font-bold ${threat.colorText} line-clamp-1`}>
                    {language === 'kn' ? threat.titleKn : threat.titleEn}
                  </h4>
                  <p className="text-[11px] text-slate-700 leading-snug line-clamp-2">
                    {language === 'kn' ? threat.actionAdviceKn : threat.actionAdviceEn}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                  <span className="font-mono font-bold text-slate-700">
                    {threat.metricLabel}
                  </span>
                  <button
                    onClick={() => {
                      const d = DISTRICTS.find((item) => item.id === threat.districtId);
                      if (d) {
                        const tList = getTaluksForDistrict(d.id, d.en, d.kn, d.lat, d.lng);
                        const firstT = tList[0];
                        const firstV = firstT.villages[0] || { id: 'v1', en: `${firstT.en} Grama`, kn: `${firstT.kn} ಗ್ರಾಮ`, lat: firstT.lat, lng: firstT.lng };
                        const newLoc: FarmWeatherLocation = {
                          districtId: d.id,
                          districtEn: d.en,
                          districtKn: d.kn,
                          talukId: firstT.id,
                          talukEn: firstT.en,
                          talukKn: firstT.kn,
                          villageName: language === 'kn' ? firstV.kn : firstV.en,
                          lat: firstV.lat,
                          lng: firstV.lng,
                          isGpsDetected: false,
                        };
                        setFarmLocation(newLoc);
                        setFarmerDistrictId(d.id);
                        setFormDistId(d.id);
                        setFormTalukId(firstT.id);
                        setFormVillageInput(newLoc.villageName);
                        try {
                          localStorage.setItem(FARM_LOCATION_STORAGE_KEY, JSON.stringify(newLoc));
                        } catch {
                          // ignore
                        }
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-emerald-800 font-bold hover:underline cursor-pointer"
                  >
                    {language === 'kn' ? 'ಆಯ್ಕೆ ಮಾಡಿ' : 'Select District'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
