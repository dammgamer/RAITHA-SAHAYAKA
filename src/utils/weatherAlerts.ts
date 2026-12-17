export interface WeatherEarlyWarning {
  id: string;
  districtId: string;
  districtKn?: string;
  districtEn?: string;
  type: 'heavy_rain' | 'drought' | 'pest_outbreak' | 'frost' | 'cyclone';
  titleEn: string;
  titleKn: string;
  advisoryEn: string;
  advisoryKn: string;
  severity: 'high' | 'medium' | 'low';
  colorBorder?: string;
  colorBg?: string;
  icon?: string;
  accentBg?: string;
  badgeKn?: string;
  badgeEn?: string;
  colorText?: string;
  actionAdviceKn?: string;
  actionAdviceEn?: string;
  metricLabel?: string;
}

export const PINNED_ALERTS_STORAGE_KEY = 'raitha_pinned_weather_alerts_v1';

export const KARNATAKA_WEATHER_ALERTS: WeatherEarlyWarning[] = [
  {
    id: 'wa-1',
    districtId: 'kolar',
    districtKn: 'ಕೋಲಾರ',
    districtEn: 'Kolar',
    type: 'heavy_rain',
    titleEn: 'Localized Heavy Rainfall & Thunderstorm Warning',
    titleKn: 'ಸ್ಥಳೀಯ ಭಾರಿ ಮಳೆ ಹಾಗೂ ಗುಡುಗು ಮುನ್ಸೂಚನೆ',
    advisoryEn: 'Postpone harvesting of mature tomato crops. Ensure drainage trenches are clear to prevent waterlogging.',
    advisoryKn: 'ಮಾಗಿದ ಟೊಮೆಟೊ ಕಟಾವನ್ನು ಮುಂದೂಡಿ. ನೀರು ನಿಲ್ಲದಂತೆ ಜಮೀನಿನಲ್ಲಿ ಬಸಿಗಾಲುವೆಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.',
    severity: 'high',
    colorBorder: 'border-blue-300',
    colorBg: 'bg-blue-50',
    icon: '🌧️',
    accentBg: 'bg-blue-100',
    badgeKn: 'ಭಾರಿ ಮಳೆ ಮುನ್ನೆಚ್ಚರಿಕೆ',
    badgeEn: 'Heavy Rain Warning',
    colorText: 'text-blue-900',
    actionAdviceKn: 'ಬಸಿಗಾಲುವೆಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ',
    actionAdviceEn: 'Clear field drainage channels',
    metricLabel: 'Expected Rainfall: 45-70mm',
  },
  {
    id: 'wa-2',
    districtId: 'haveri',
    districtKn: 'ಹಾವೇರಿ',
    districtEn: 'Haveri',
    type: 'pest_outbreak',
    titleEn: 'Byadgi Chilli Thrips & Powdery Mildew Alert',
    titleKn: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ ನುಸಿ ಹಾಗೂ ಬೂದಿ ರೋಗ ಎಚ್ಚರಿಕೆ',
    advisoryEn: 'High humidity favors thrips. Apply recommended bio-pesticides or neem oil spray during early morning hours.',
    advisoryKn: 'ಹೆಚ್ಚಿನ ತೇವಾಮೆಯಿಂದ ನುಸಿ ಬಾಧೆ ಹೆಚ್ಚಾಗಬಹುದು. ಮುಂಜಾನೆ ವೇಳೆ ಶಿಫಾರಸು ಮಾಡಿದ ಸಾವಯವ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ.',
    severity: 'medium',
    colorBorder: 'border-amber-300',
    colorBg: 'bg-amber-50',
    icon: '🐛',
    accentBg: 'bg-amber-100',
    badgeKn: 'ಕೀಟ ಬಾಧೆ ಎಚ್ಚರಿಕೆ',
    badgeEn: 'Pest Outbreak Alert',
    colorText: 'text-amber-900',
    actionAdviceKn: 'ಸಾವಯವ ತೈಲ ಸಿಂಪಡಿಸಿ',
    actionAdviceEn: 'Apply neem oil spray',
    metricLabel: 'Humidity: 88%',
  },
  {
    id: 'wa-3',
    districtId: 'shivamogga',
    districtKn: 'ಶಿವಮೊಗ್ಗ',
    districtEn: 'Shivamogga',
    type: 'heavy_rain',
    titleEn: 'Arecanut Koleroga Prophylactic Spray Advisory',
    titleKn: 'ಅಡಿಕೆ ಕೊಳೆರೋಗ ತಡೆಗಟ್ಟುವ ಮುನ್ನೆಚ್ಚರಿಕೆ',
    advisoryEn: 'Continuous monsoon showers detected. Apply 1% Bordeaux mixture on areca bunches immediately.',
    advisoryKn: 'ಸತತ ಮಳೆಯಾಗುತ್ತಿರುವುದರಿಂದ ಅಡಿಕೆ ಗೊಂಚಲುಗಳಿಗೆ ಶೇಕಡಾ 1ರ ಬೋರ್ಡೊ ದ್ರಾವಣವನ್ನು ತಕ್ಷಣ ಸಿಂಪಡಿಸಿ.',
    severity: 'high',
    colorBorder: 'border-emerald-300',
    colorBg: 'bg-emerald-50',
    icon: '🌧️',
    accentBg: 'bg-emerald-100',
    badgeKn: 'ಕೊಳೆರೋಗ ಎಚ್ಚರಿಕೆ',
    badgeEn: 'Koleroga Advisory',
    colorText: 'text-emerald-900',
    actionAdviceKn: 'ಬೋರ್ಡೊ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ',
    actionAdviceEn: 'Spray Bordeaux mixture',
    metricLabel: 'Rainfall: 60mm',
  },
];

export function evaluateDistrictWeatherWarnings(...args: any[]): WeatherEarlyWarning[] {
  const districtIdOrObj = args[0];
  const districtId = typeof districtIdOrObj === 'string' ? districtIdOrObj : districtIdOrObj?.id || 'kolar';
  return KARNATAKA_WEATHER_ALERTS.filter((w) => w.districtId === districtId || true);
}

export function getKarnatakaWideThreatRadar(): WeatherEarlyWarning[] {
  return KARNATAKA_WEATHER_ALERTS;
}
