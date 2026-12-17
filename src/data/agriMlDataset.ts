export type KarnatakaAgroZone =
  | 'Southern Dry'
  | 'Northern Dry'
  | 'Central Transition'
  | 'Coastal & Malnad';

export type CropSeason = 'Kharif' | 'Rabi' | 'Zaid';

export interface AgriSample {
  id: number | string;
  crop: string;
  N: number;
  P: number;
  K: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  region: KarnatakaAgroZone | string;
  season: CropSeason;
  ndvi: number;
  yieldQtlPerAcre: number;
}

export interface CropAgronomySpec {
  cropId: string;
  crop: string;
  kn: string;
  glyph: string;
  soilType: string;
  idealN: [number, number];
  idealP: [number, number];
  idealK: [number, number];
  idealPh: [number, number];
  idealTemp: [number, number];
  idealHumidity: [number, number];
  idealRainfall: [number, number];
  kcMid: number;
  baseYieldQtlPerAcre: number;
  basePricePerQtl: number;
}

export const CROP_AGRONOMY_SPECS: CropAgronomySpec[] = [
  {
    cropId: 'tomato',
    crop: 'Tomato',
    kn: 'ಟೊಮೆಟೊ',
    glyph: '🍅',
    soilType: 'Well-drained red loam with rich organic carbon',
    idealN: [90, 130],
    idealP: [50, 75],
    idealK: [60, 90],
    idealPh: [6.0, 7.0],
    idealTemp: [21, 28],
    idealHumidity: [55, 75],
    idealRainfall: [60, 120],
    kcMid: 1.15,
    baseYieldQtlPerAcre: 145,
    basePricePerQtl: 3400,
  },
  {
    cropId: 'paddy',
    crop: 'Paddy (Sona Masuri)',
    kn: 'ಭತ್ತ (ಸೋನಾ ಮಸೂರಿ)',
    glyph: '🌾',
    soilType: 'Alluvial clay loam with strong water retention',
    idealN: [85, 130],
    idealP: [40, 60],
    idealK: [35, 60],
    idealPh: [5.8, 7.0],
    idealTemp: [22, 32],
    idealHumidity: [70, 90],
    idealRainfall: [180, 290],
    kcMid: 1.2,
    baseYieldQtlPerAcre: 28,
    basePricePerQtl: 2400,
  },
  {
    cropId: 'ragi',
    crop: 'Ragi (Finger Millet)',
    kn: 'ರಾಗಿ',
    glyph: '🌾',
    soilType: 'Red sandy loam and light lateritic dryland soil',
    idealN: [40, 70],
    idealP: [25, 45],
    idealK: [20, 45],
    idealPh: [5.5, 7.2],
    idealTemp: [24, 30],
    idealHumidity: [50, 72],
    idealRainfall: [70, 130],
    kcMid: 0.9,
    baseYieldQtlPerAcre: 14,
    basePricePerQtl: 4200,
  },
  {
    cropId: 'cotton',
    crop: 'Cotton (Kapas)',
    kn: 'ಹತ್ತಿ',
    glyph: '☁️',
    soilType: 'Deep black cotton vertisol soil',
    idealN: [100, 140],
    idealP: [40, 65],
    idealK: [20, 45],
    idealPh: [6.8, 8.0],
    idealTemp: [25, 34],
    idealHumidity: [55, 80],
    idealRainfall: [65, 120],
    kcMid: 1.15,
    baseYieldQtlPerAcre: 12,
    basePricePerQtl: 7200,
  },
  {
    cropId: 'tur',
    crop: 'Tur Dal (Red Gram)',
    kn: 'ತೊಗರಿ ಬೇಳೆ',
    glyph: '🫘',
    soilType: 'Medium black and dry red loam with zero waterlogging',
    idealN: [18, 45],
    idealP: [45, 75],
    idealK: [18, 40],
    idealPh: [6.5, 7.8],
    idealTemp: [26, 35],
    idealHumidity: [40, 65],
    idealRainfall: [75, 145],
    kcMid: 0.95,
    baseYieldQtlPerAcre: 8.5,
    basePricePerQtl: 7800,
  },
  {
    cropId: 'potato',
    crop: 'Potato',
    kn: 'ಆಲೂಗಡ್ಡೆ',
    glyph: '🥔',
    soilType: 'Loose friable sandy loam in cool plateaus',
    idealN: [85, 120],
    idealP: [55, 85],
    idealK: [85, 130],
    idealPh: [5.4, 6.4],
    idealTemp: [15, 22],
    idealHumidity: [65, 82],
    idealRainfall: [80, 140],
    kcMid: 1.15,
    baseYieldQtlPerAcre: 92,
    basePricePerQtl: 2800,
  },
  {
    cropId: 'onion',
    crop: 'Onion',
    kn: 'ಈರುಳ್ಳಿ',
    glyph: '🧅',
    soilType: 'Friable sandy loam rich in sulfur and potash',
    idealN: [75, 110],
    idealP: [40, 60],
    idealK: [50, 80],
    idealPh: [6.0, 7.2],
    idealTemp: [20, 29],
    idealHumidity: [48, 68],
    idealRainfall: [50, 100],
    kcMid: 1.05,
    baseYieldQtlPerAcre: 105,
    basePricePerQtl: 2600,
  },
  {
    cropId: 'chilli',
    crop: 'Byadgi Chilli',
    kn: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ',
    glyph: '🌶️',
    soilType: 'Medium black and transitional clay loam',
    idealN: [90, 130],
    idealP: [50, 75],
    idealK: [50, 80],
    idealPh: [6.2, 7.4],
    idealTemp: [24, 33],
    idealHumidity: [55, 76],
    idealRainfall: [65, 115],
    kcMid: 1.05,
    baseYieldQtlPerAcre: 11,
    basePricePerQtl: 42000,
  },
  {
    cropId: 'maize',
    crop: 'Maize (Corn)',
    kn: 'ಮೆಕ್ಕೆಜೋಳ',
    glyph: '🌽',
    soilType: 'Fertile red clay loam or black cotton loam',
    idealN: [100, 145],
    idealP: [45, 70],
    idealK: [40, 70],
    idealPh: [5.8, 7.3],
    idealTemp: [22, 31],
    idealHumidity: [58, 78],
    idealRainfall: [80, 160],
    kcMid: 1.2,
    baseYieldQtlPerAcre: 26,
    basePricePerQtl: 2200,
  },
  {
    cropId: 'groundnut',
    crop: 'Groundnut',
    kn: 'ಶೇಂಗಾ (ನೆಲಕಡಲೆ)',
    glyph: '🥜',
    soilType: 'Well-drained light red sandy soil rich in calcium',
    idealN: [20, 45],
    idealP: [40, 65],
    idealK: [30, 55],
    idealPh: [6.0, 7.2],
    idealTemp: [24, 32],
    idealHumidity: [50, 70],
    idealRainfall: [60, 110],
    kcMid: 1.0,
    baseYieldQtlPerAcre: 10.5,
    basePricePerQtl: 6800,
  },
];

export const KARNATAKA_AGRO_ZONES: KarnatakaAgroZone[] = [
  'Southern Dry',
  'Northern Dry',
  'Central Transition',
  'Coastal & Malnad',
];

export const CROP_SEASONS: CropSeason[] = ['Kharif', 'Rabi', 'Zaid'];

function buildSeededKarnatakaDataset(): AgriSample[] {
  const rows: AgriSample[] = [];
  const zones: KarnatakaAgroZone[] = ['Southern Dry', 'Northern Dry', 'Central Transition', 'Coastal & Malnad'];
  const seasons: CropSeason[] = ['Kharif', 'Rabi', 'Zaid'];

  let id = 1;
  // Generate 320 deterministic regional plots across the 10 crops & 4 Karnataka agro-zones
  for (let rep = 0; rep < 32; rep++) {
    for (let cIdx = 0; cIdx < CROP_AGRONOMY_SPECS.length; cIdx++) {
      const spec = CROP_AGRONOMY_SPECS[cIdx];
      const jitter = ((rep * 7 + cIdx * 13) % 11) - 5; // -5..+5
      const ratio = ((rep * 3 + cIdx) % 10) / 10;

      const N = Math.round(spec.idealN[0] + (spec.idealN[1] - spec.idealN[0]) * ratio + jitter * 0.5);
      const P = Math.round(spec.idealP[0] + (spec.idealP[1] - spec.idealP[0]) * ratio + jitter * 0.3);
      const K = Math.round(spec.idealK[0] + (spec.idealK[1] - spec.idealK[0]) * ratio + jitter * 0.4);
      const ph = Number((spec.idealPh[0] + (spec.idealPh[1] - spec.idealPh[0]) * ratio).toFixed(1));
      const temperature = Number((spec.idealTemp[0] + (spec.idealTemp[1] - spec.idealTemp[0]) * ratio).toFixed(1));
      const humidity = Math.round(spec.idealHumidity[0] + (spec.idealHumidity[1] - spec.idealHumidity[0]) * ratio);
      const rainfall = Math.round(spec.idealRainfall[0] + (spec.idealRainfall[1] - spec.idealRainfall[0]) * ratio);
      const ndvi = Number((0.64 + (ratio * 0.22)).toFixed(2));
      const yieldQtlPerAcre = Number((spec.baseYieldQtlPerAcre * (0.88 + ndvi * 0.28)).toFixed(1));

      rows.push({
        id: id++,
        crop: spec.crop,
        N: Math.max(5, N),
        P: Math.max(5, P),
        K: Math.max(10, K),
        ph,
        temperature,
        humidity,
        rainfall,
        region: zones[(rep + cIdx) % zones.length],
        season: seasons[(rep + cIdx) % seasons.length],
        ndvi,
        yieldQtlPerAcre,
      });
    }
  }
  return rows;
}

export const DEFAULT_AGRI_DATASET: AgriSample[] = buildSeededKarnatakaDataset();
export const AGRI_ML_DATASET: AgriSample[] = DEFAULT_AGRI_DATASET;

export function parseAgriCsv(csvText: string): AgriSample[] {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idxOf = (names: string[], fallbackIdx: number) => {
    const found = headers.findIndex((h) => names.some((n) => h === n || h.includes(n)));
    return found >= 0 ? found : fallbackIdx;
  };

  const iN = idxOf(['n', 'nitrogen'], 0);
  const iP = idxOf(['p', 'phosphorus'], 1);
  const iK = idxOf(['k', 'potassium'], 2);
  const iTemp = idxOf(['temp', 'temperature'], 3);
  const iHum = idxOf(['hum', 'humidity'], 4);
  const iPh = idxOf(['ph'], 5);
  const iRain = idxOf(['rain', 'rainfall'], 6);
  const iCrop = idxOf(['crop', 'label'], 7);
  const iYield = idxOf(['yield'], 8);
  const iRegion = idxOf(['region', 'zone'], 9);
  const iSeason = idxOf(['season'], 10);
  const iNdvi = idxOf(['ndvi'], 11);

  const parsed: AgriSample[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < 4) continue;
    const cropVal = cols[iCrop] || cols[cols.length - 1] || 'Tomato';
    parsed.push({
      id: i,
      crop: cropVal,
      N: parseFloat(cols[iN]) || 80,
      P: parseFloat(cols[iP]) || 45,
      K: parseFloat(cols[iK]) || 40,
      temperature: parseFloat(cols[iTemp]) || 26,
      humidity: parseFloat(cols[iHum]) || 68,
      ph: parseFloat(cols[iPh]) || 6.5,
      rainfall: parseFloat(cols[iRain]) || 100,
      yieldQtlPerAcre: parseFloat(cols[iYield]) || 15,
      region: (cols[iRegion] as KarnatakaAgroZone) || 'Southern Dry',
      season: ((cols[iSeason] as CropSeason) || 'Kharif'),
      ndvi: parseFloat(cols[iNdvi]) || 0.72,
    });
  }
  return parsed;
}

export function exportDatasetToCsv(dataset: AgriSample[]): string {
  const headers = ['ID', 'N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall', 'crop', 'yieldQtlPerAcre', 'region', 'season', 'ndvi'];
  const rows = dataset.map((d) => [
    d.id,
    d.N,
    d.P,
    d.K,
    d.temperature,
    d.humidity,
    d.ph,
    d.rainfall,
    d.crop,
    d.yieldQtlPerAcre,
    d.region,
    d.season,
    d.ndvi,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
