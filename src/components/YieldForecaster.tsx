import React, { useState, useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Crop, District } from '../data/raithaData';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Area
} from 'recharts';
import {
  TrendingUp,
  Sprout,
  Droplets,
  Calendar,
  Layers,
  Award,
  Sparkles,
  ArrowRight,
  Volume2,
  CheckCircle2,
  BarChart3,
  LineChart as LineChartIcon,
  ShieldCheck,
  Clock,
  Compass
} from 'lucide-react';

interface YieldForecasterProps {
  selectedCrop: Crop;
  selectedDistrict: District;
  onApplyYieldToCalculator: (yieldKg: number) => void;
  onSpeakText?: (text: string, lang?: string) => void;
}

// 5-Season Historical & Projected Data Point
export interface SeasonHistoricalPoint {
  seasonKey: string;
  seasonNameKn: string;
  seasonNameEn: string;
  year: number;
  yieldKgPerAcre: number;
  stateAvgKgPerAcre: number;
  rainConditionKn: string;
  rainConditionEn: string;
  isProjected?: boolean;
}

interface CropYieldBenchmark {
  baseKgPerAcre: number;
  minKgPerAcre: number;
  maxKgPerAcre: number;
  primarySeasonKn: string;
  primarySeasonEn: string;
  durationDays: number;
  sowingWindowKn: string;
  sowingWindowEn: string;
  costOfCultivationPerAcre: number;
  historicalSeasons: SeasonHistoricalPoint[];
  advisoryTipsKn: string[];
  advisoryTipsEn: string[];
}

const CROP_BENCHMARKS: Record<string, CropYieldBenchmark> = {
  tomato: {
    baseKgPerAcre: 16000,
    minKgPerAcre: 12000,
    maxKgPerAcre: 22000,
    primarySeasonKn: 'ಮುಂಗಾರು / ಹಿಂಗಾರು (Kharif / Rabi)',
    primarySeasonEn: 'Kharif / Rabi Multi-Season',
    durationDays: 110,
    sowingWindowKn: 'ಜೂನ್ 15 - ಜುಲೈ 25 & ಅಕ್ಟೋಬರ್ 10 - ನವೆಂಬರ್ 20',
    sowingWindowEn: 'Jun 15 - Jul 25 & Oct 10 - Nov 20',
    costOfCultivationPerAcre: 48000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 14200,
        stateAvgKgPerAcre: 12600,
        rainConditionKn: 'ಸಾಮಾನ್ಯ ಮಳೆ (Normal)',
        rainConditionEn: 'Normal Monsoon'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 15500,
        stateAvgKgPerAcre: 13400,
        rainConditionKn: 'ಉತ್ತಮ ಮಳೆ (Abundant)',
        rainConditionEn: 'Abundant Rainfall'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 13100,
        stateAvgKgPerAcre: 11200,
        rainConditionKn: 'ಮಳೆ ಕೊರತೆ (Deficit / Drought)',
        rainConditionEn: 'Monsoon Deficit'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 16400,
        stateAvgKgPerAcre: 14100,
        rainConditionKn: 'ಅನುಕೂಲಕರ ಮಳೆ (Optimal)',
        rainConditionEn: 'Optimal Monsoon'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 17400,
        stateAvgKgPerAcre: 14800,
        rainConditionKn: 'ಪ್ರಸ್ತುತ ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Favorable Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ತೊಗಟು ಕಟ್ಟುವುದು (Trellising) ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿಯಿಂದ ಇಳುವರಿ ಶೇ.25 ರಷ್ಟು ಹೆಚ್ಚುತ್ತದೆ.',
      'ನಾಟಿ ಮಾಡಿದ 30 ಮತ್ತು 60 ದಿನಗಳಲ್ಲಿ 19:19:19 ಹಾಗೂ ಬೋರಾನ್ ಸಿಂಪಡಣೆ ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯುತ್ತದೆ.',
      'ಎಲೆ ಸುರುಟು ವೈರಸ್ ತಡೆಗಟ್ಟಲು ಹಳದಿ ಬಲೆ (Yellow Sticky Traps) ಪ್ರತಿ ಎಕರೆಗೆ 10 ಅಳವಡಿಸಿ.'
    ],
    advisoryTipsEn: [
      'Trellising and drip fertigation increases marketable fruit yield by up to 25%.',
      'Foliar spray of 19:19:19 and Boron at 30 and 60 days prevents flower and blossom drop.',
      'Install 10 yellow sticky traps per acre to control whiteflies and leaf-curl virus.'
    ]
  },
  onion: {
    baseKgPerAcre: 9000,
    minKgPerAcre: 6500,
    maxKgPerAcre: 13500,
    primarySeasonKn: 'ಹಿಂಗಾರು / ಮುಂಗಾರು (Rabi / Kharif)',
    primarySeasonEn: 'Rabi / Late Kharif',
    durationDays: 120,
    sowingWindowKn: 'ಜುಲೈ 1 - ಆಗಸ್ಟ್ 15 & ಅಕ್ಟೋಬರ್ 15 - ನವೆಂಬರ್ 30',
    sowingWindowEn: 'Jul 01 - Aug 15 & Oct 15 - Nov 30',
    costOfCultivationPerAcre: 35000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 8200,
        stateAvgKgPerAcre: 7300,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 8900,
        stateAvgKgPerAcre: 7700,
        rainConditionKn: 'ಉತ್ತಮ (Good)',
        rainConditionEn: 'Good Rainfall'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 7100,
        stateAvgKgPerAcre: 6100,
        rainConditionKn: 'ಖುಷ್ಕಿ ಕೊರತೆ (Dry Spell)',
        rainConditionEn: 'Dry Spell'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 9400,
        stateAvgKgPerAcre: 8050,
        rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 9900,
        stateAvgKgPerAcre: 8500,
        rainConditionKn: 'ಪ್ರಸ್ತುತ ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Favorable Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ಬಲ್ಬ್ ಬೆಳೆಯುವ ಹಂತದಲ್ಲಿ (Bulbing stage) ಸಲ್ಫರ್ (ಗಂಧಕ) 10 ಕೆಜಿ/ಎಕರೆ ಹಾಕುವುದರಿಂದ ಈರುಳ್ಳಿ ಹೊಳಪು ಹೆಚ್ಚುತ್ತದೆ.',
      'ಕೊಯ್ಲಿಗೆ 15 ದಿನಗಳ ಮುಂಚಿತವಾಗಿ ನೀರು ನಿಲ್ಲಿಸಿ, ಗಡ್ಡೆಗಳು ಚೆನ್ನಾಗಿ ಗಟ್ಟಿಯಾಗುತ್ತವೆ.',
      'ಪರ್ಪಲ್ ಬ್ಲಾಚ್ ರೋಗ ತಡೆಗೆ ಮ್ಯಾಂಕೋಜೆಬ್ 2.5 ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.'
    ],
    advisoryTipsEn: [
      'Apply 10 kg Sulphur per acre during bulbing stage to enhance skin pungency and color.',
      'Withhold irrigation 15 days before harvest to allow proper neck-fall and storage curing.',
      'Prevent purple blotch disease using Mancozeb foliar spray at 2.5g/L.'
    ]
  },
  ragi: {
    baseKgPerAcre: 1600,
    minKgPerAcre: 1100,
    maxKgPerAcre: 2400,
    primarySeasonKn: 'ಮುಂಗಾರು (Kharif Rainfed)',
    primarySeasonEn: 'Kharif Rainfed / Semi-Irrigated',
    durationDays: 115,
    sowingWindowKn: 'ಜುಲೈ 10 - ಆಗಸ್ಟ್ 10 (ಪುನರ್ವಸು / ಪುಷ್ಯ ಮಳೆ)',
    sowingWindowEn: 'Jul 10 - Aug 10 (Main Monsoon)',
    costOfCultivationPerAcre: 18000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 1450,
        stateAvgKgPerAcre: 1250,
        rainConditionKn: 'ಸಾಮಾನ್ಯ ಮಳೆ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 1620,
        stateAvgKgPerAcre: 1350,
        rainConditionKn: 'ಹೆಚ್ಚಿನ ಮಳೆ (High)',
        rainConditionEn: 'High Monsoon'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 1280,
        stateAvgKgPerAcre: 1080,
        rainConditionKn: 'ಬರಗಾಲ (El Niño Deficit)',
        rainConditionEn: 'Drought Deficit'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 1680,
        stateAvgKgPerAcre: 1420,
        rainConditionKn: 'ಉತ್ತಮ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 1780,
        stateAvgKgPerAcre: 1490,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected Good',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'GPU-28 ಅಥವಾ MR-6 ಸುಧಾರಿತ ತಳಿ ಬಳಸಿದರೆ ಪ್ರತಿ ಎಕರೆಗೆ 18-22 ಕ್ವಿಂಟಾಲ್ ಖಚಿತ ಇಳುವರಿ.',
      'ನಾಟಿ ಮಾಡಿದ 25 ದಿನಗಳಲ್ಲಿ ಕೋನೋ-ವೀಡರ್ ಮೂಲಕ ಎಡೆಕುಂಟೆ ಹೊಡೆದರೆ ಬೇರುಗಳು ಬಲಗೊಳ್ಳುತ್ತವೆ.',
      'ಕಾಳು ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ಲಘು ನೀರಾವರಿ ಒದಗಿಸಿದರೆ ಕಾಳು ದಪ್ಪವಾಗಿ ತೂಕ ಬರುತ್ತದೆ.'
    ],
    advisoryTipsEn: [
      'Using certified high-yielding varieties like GPU-28 or MR-6 ensures 18-22 quintals/acre.',
      'Inter-cultivation with cono-weeder at 25 days stimulates robust root tillering.',
      'Supplemental life-saving irrigation at grain filling stage prevents shriveled grain.'
    ]
  },
  paddy: {
    baseKgPerAcre: 2500,
    minKgPerAcre: 1800,
    maxKgPerAcre: 3400,
    primarySeasonKn: 'ಮುಂಗಾರು & ಬೇಸಿಗೆ (Kharif & Summer)',
    primarySeasonEn: 'Kharif & Summer Irrigated',
    durationDays: 135,
    sowingWindowKn: 'ಜೂನ್ 20 - ಜುಲೈ 30 & ಡಿಸೆಂಬರ್ 15 - ಜನವರಿ 20',
    sowingWindowEn: 'Jun 20 - Jul 30 & Dec 15 - Jan 20',
    costOfCultivationPerAcre: 26000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 2350,
        stateAvgKgPerAcre: 2100,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 2580,
        stateAvgKgPerAcre: 2280,
        rainConditionKn: 'ಉತ್ತಮ (Good)',
        rainConditionEn: 'Good'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 2150,
        stateAvgKgPerAcre: 1910,
        rainConditionKn: 'ಕಾವೇರಿ/ಕೃಷ್ಣಾ ಜಲಾಶಯ ಕೊರತೆ',
        rainConditionEn: 'Reservoir Deficit'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 2650,
        stateAvgKgPerAcre: 2320,
        rainConditionKn: 'ಭರ್ತಿ ಜಲಾಶಯ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 2780,
        stateAvgKgPerAcre: 2420,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ಶ್ರೀ (SRI) ಪದ್ಧತಿಯಲ್ಲಿ ಸಾಲು ನಾಟಿ ಮಾಡುವುದರಿಂದ ನೀರಿನ ಮಿತವ್ಯಯ ಮತ್ತು ಶೇ.20 ಹೆಚ್ಚಿನ ಇಳುವರಿ.',
      'ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು ಹತೋಟಿಗೆ ಕಾರ್ಬೋಫ್ಯುರಾನ್ ಅಥವಾ ಕ್ಲೋರಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಬಳಸಿ.',
      'ತೆನೆ ಮೂಡುವಾಗ ನೀರು ನಿಲ್ಲಿಸಿ, ನಂತರ ತೆಳುವಾಗಿ ನೀರು ಹಾಯಿಸಿ.'
    ],
    advisoryTipsEn: [
      'SRI (System of Rice Intensification) method saves 30% water and boosts yield by 20%.',
      'Apply Chlorantraniliprole for stem borer and leaf folder prevention at tillering.',
      'Maintain saturated rather than deep flooded water levels during panicle initiation.'
    ]
  },
  'banana-yelakki': {
    baseKgPerAcre: 14000,
    minKgPerAcre: 10000,
    maxKgPerAcre: 20000,
    primarySeasonKn: 'ವಾರ್ಷಿಕ ತೋಟಗಾರಿಕೆ (Annual Plantation)',
    primarySeasonEn: 'Annual Year-Round Plantation',
    durationDays: 330,
    sowingWindowKn: 'ಮೇ - ಆಗಸ್ಟ್ (ಮುಂಗಾರು ಆರಂಭ ಉತ್ತಮ)',
    sowingWindowEn: 'May - August (Monsoon onset ideal)',
    costOfCultivationPerAcre: 65000,
    historicalSeasons: [
      {
        seasonKey: '2021 Annual',
        seasonNameKn: '2021 ವಾರ್ಷಿಕ',
        seasonNameEn: '2021 Annual',
        year: 2021,
        yieldKgPerAcre: 13200,
        stateAvgKgPerAcre: 11800,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Annual',
        seasonNameKn: '2022 ವಾರ್ಷಿಕ',
        seasonNameEn: '2022 Annual',
        year: 2022,
        yieldKgPerAcre: 14100,
        stateAvgKgPerAcre: 12500,
        rainConditionKn: 'ಉತ್ತಮ (Good)',
        rainConditionEn: 'Good'
      },
      {
        seasonKey: '2023 Annual',
        seasonNameKn: '2023 ವಾರ್ಷಿಕ',
        seasonNameEn: '2023 Annual',
        year: 2023,
        yieldKgPerAcre: 12500,
        stateAvgKgPerAcre: 11000,
        rainConditionKn: 'ಬೇಸಿಗೆ ಬಿಸಿಲ ತಾಪ (Heat Stress)',
        rainConditionEn: 'Heat Stress'
      },
      {
        seasonKey: '2024 Annual',
        seasonNameKn: '2024 ವಾರ್ಷಿಕ',
        seasonNameEn: '2024 Annual',
        year: 2024,
        yieldKgPerAcre: 14800,
        stateAvgKgPerAcre: 13100,
        rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 15600,
        stateAvgKgPerAcre: 13800,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ಪ್ರತಿ ಗಿಡಕ್ಕೆ ತಿಂಗಳಿಗೆ 200 ಗ್ರಾಂ ಪೊಟ್ಯಾಶ್ ಮತ್ತು ಬೇವಿನ ಹಿಂಡಿ ನೀಡಿದರೆ ಗೊನೆ ತೂಕ ಹೆಚ್ಚುತ್ತದೆ.',
      'ಗೊನೆ ಹೊರಬಂದ ನಂತರ ಕಡೆಯ ಹೂವಿನ ಮೊಗ್ಗು ಕತ್ತರಿಸಿ (Denavelling) ಚೀಲ ಹೊದಿಸಿ.',
      'ಸಿಗಟೋಕ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ ತಡೆಗೆ ಪ್ರೊಪಿಕೊನಜೋಲ್ 1 ಮಿ.ಲೀ/ಲೀ ಸಿಂಪಡಿಸಿ.'
    ],
    advisoryTipsEn: [
      'Feed 200g MOP (Potash) and Neem cake monthly to maximize bunch weight and fingers.',
      'Denavelling (removing male bud) and bunch bagging with blue perforated sleeves improves grade.',
      'Control Sigatoka leaf spot with Propiconazole at 1 ml/L during humid monsoon months.'
    ]
  },
  'tur-dal': {
    baseKgPerAcre: 850,
    minKgPerAcre: 550,
    maxKgPerAcre: 1350,
    primarySeasonKn: 'ಮುಂಗಾರು (Kharif Rainfed Pulse)',
    primarySeasonEn: 'Kharif Rainfed Pulse',
    durationDays: 160,
    sowingWindowKn: 'ಜೂನ್ 15 - ಜುಲೈ 15 (ಆರ್ದ್ರಾ / ಪುನರ್ವಸು ಮಳೆ)',
    sowingWindowEn: 'Jun 15 - Jul 15 (Early Kharif)',
    costOfCultivationPerAcre: 16000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 780,
        stateAvgKgPerAcre: 670,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 890,
        stateAvgKgPerAcre: 740,
        rainConditionKn: 'ಉತ್ತಮ (Good)',
        rainConditionEn: 'Good'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 640,
        stateAvgKgPerAcre: 520,
        rainConditionKn: 'ಉತ್ತರ ಕರ್ನಾಟಕ ಬರ (Severe Drought)',
        rainConditionEn: 'Severe Drought'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 880,
        stateAvgKgPerAcre: 750,
        rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 950,
        stateAvgKgPerAcre: 790,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ನಾಟಿ ಮಾಡಿದ 45 ಮತ್ತು 70 ದಿನಗಳಲ್ಲಿ ತುದಿ ಚಿವುಟುವುದರಿಂದ (Nipping) ಕವಲುಗಳು ಹೆಚ್ಚಾಗಿ ಇಳುವರಿ ದ್ವಿಗುಣ.',
      'ಕಲಬುರಗಿ ಕೆಂಪು ತೊಗರಿ (TS-3R) ತಳಿ ಬಳಸಿದರೆ ನೆಟೆ ರೋಗಕ್ಕೆ (Wilt) ನೈಸರ್ಗಿಕ ನಿರೋಧಕತೆ.',
      'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ಹತೋಟಿಗೆ ಹೂವಾಡುವ ಹಂತದಲ್ಲಿ ಇಮಾಮೆಕ್ಟಿನ್ ಬೆಂಜೊಯೆಟ್ ಸಿಂಪಡಿಸಿ.'
    ],
    advisoryTipsEn: [
      'Terminal nipping at 45 and 70 days promotes profuse secondary and tertiary branching.',
      'Use wilt-resistant certified seeds such as TS-3R or GRG-811 suited for North Karnataka.',
      'Spray Emamectin Benzoate 5% SG at 50% flowering to control pod borers effectively.'
    ]
  },
  maize: {
    baseKgPerAcre: 3000,
    minKgPerAcre: 2200,
    maxKgPerAcre: 4000,
    primarySeasonKn: 'ಮುಂಗಾರು & ಹಿಂಗಾರು',
    primarySeasonEn: 'Kharif & Rabi Dual Season',
    durationDays: 110,
    sowingWindowKn: 'ಜೂನ್ 1 - ಜುಲೈ 15 & ಅಕ್ಟೋಬರ್ 15 - ನವೆಂಬರ್ 20',
    sowingWindowEn: 'Jun 01 - Jul 15 & Oct 15 - Nov 20',
    costOfCultivationPerAcre: 22000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 2850,
        stateAvgKgPerAcre: 2500,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 3100,
        stateAvgKgPerAcre: 2720,
        rainConditionKn: 'ಹೆಚ್ಚಿನ ಮಳೆ (High)',
        rainConditionEn: 'High'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 2600,
        stateAvgKgPerAcre: 2280,
        rainConditionKn: 'ಮಳೆ ಕೊರತೆ (Low Rainfall)',
        rainConditionEn: 'Low Rainfall'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 3180,
        stateAvgKgPerAcre: 2800,
        rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 3320,
        stateAvgKgPerAcre: 2920,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ಲದ್ದಿ ಹುಳು (Fall Armyworm) ಹತೋಟಿಗೆ ಬೀಜೋಪಚಾರ ಮತ್ತು ಎಲೆ ಸುಳಿಯಲ್ಲಿ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.',
      'ತೆನೆ ಹಾಲು ತುಂಬುವ ಹಂತದಲ್ಲಿ ನೀರು ಕಡಿಮೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
      'ಪ್ರತಿ ಎಕರೆಗೆ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ 10 ಕೆಜಿ ಬಳಸುವುದರಿಂದ ಕಾಳು ಸಾಂದ್ರತೆ ಹೆಚ್ಚುತ್ತದೆ.'
    ],
    advisoryTipsEn: [
      'Manage Fall Armyworm (FAW) through whorl application of sand-lime mixture or Spinetoram.',
      'Ensure uninterrupted soil moisture during critical silking and milk stages.',
      'Soil application of 10 kg Zinc Sulphate prevents white bud and increases cob fill.'
    ]
  },
  'byadgi-chilli': {
    baseKgPerAcre: 1100,
    minKgPerAcre: 750,
    maxKgPerAcre: 1650,
    primarySeasonKn: 'ಮುಂಗಾರು (Kharif Commercial)',
    primarySeasonEn: 'Kharif High Value Commercial',
    durationDays: 150,
    sowingWindowKn: 'ಜೂನ್ 10 - ಜುಲೈ 20',
    sowingWindowEn: 'Jun 10 - Jul 20',
    costOfCultivationPerAcre: 38000,
    historicalSeasons: [
      {
        seasonKey: '2021 Kharif',
        seasonNameKn: '2021 ಮುಂಗಾರು',
        seasonNameEn: '2021 Kharif',
        year: 2021,
        yieldKgPerAcre: 1020,
        stateAvgKgPerAcre: 880,
        rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
        rainConditionEn: 'Normal'
      },
      {
        seasonKey: '2022 Kharif',
        seasonNameKn: '2022 ಮುಂಗಾರು',
        seasonNameEn: '2022 Kharif',
        year: 2022,
        yieldKgPerAcre: 1140,
        stateAvgKgPerAcre: 960,
        rainConditionKn: 'ಉತ್ತಮ (Good)',
        rainConditionEn: 'Good'
      },
      {
        seasonKey: '2023 Kharif',
        seasonNameKn: '2023 ಮುಂಗಾರು',
        seasonNameEn: '2023 Kharif',
        year: 2023,
        yieldKgPerAcre: 890,
        stateAvgKgPerAcre: 740,
        rainConditionKn: 'ಮಳೆ ಕೊರತೆ (Deficit)',
        rainConditionEn: 'Deficit'
      },
      {
        seasonKey: '2024 Kharif',
        seasonNameKn: '2024 ಮುಂಗಾರು',
        seasonNameEn: '2024 Kharif',
        year: 2024,
        yieldKgPerAcre: 1180,
        stateAvgKgPerAcre: 1010,
        rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
        rainConditionEn: 'Optimal'
      },
      {
        seasonKey: '2025-26 Forecast',
        seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
        seasonNameEn: '2025-26 Projected',
        year: 2025,
        yieldKgPerAcre: 1260,
        stateAvgKgPerAcre: 1070,
        rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
        rainConditionEn: 'Projected',
        isProjected: true
      }
    ],
    advisoryTipsKn: [
      'ಬ್ಯಾಡಗಿ ಕಡ್ಡಿ ತಳಿಯ ಸಹಜ ಕೆಂಪು ಬಣ್ಣಕ್ಕೆ ಪೊಟ್ಯಾಶ್ ಮತ್ತು ಬೋರಾನ್ ಸಮತೋಲನ ಅಗತ್ಯ.',
      'ನುಸಿ (Mites) ಮತ್ತು ಜಿಗಿಹುಳು ತಡೆಗೆ ಬೇವಿನ ಕಷಾಯ ಅಥವಾ ಡೈಫೆಂತಿವುರಾನ್ ಬಳಸಿ.',
      'ಸೂರ್ಯನ ಬಿಸಿಲಿನಲ್ಲಿ ಸ್ವಚ್ಛ ಚಾಪೆಗಳ ಮೇಲೆ ಒಣಗಿಸುವುದರಿಂದ ಎಫ್ಲಟಾಕ್ಸಿನ್ ರಹಿತ ಗುಣಮಟ್ಟ ಸಿಗುತ್ತದೆ.'
    ],
    advisoryTipsEn: [
      'Balanced Potash and Boron nutrition preserves the deep ASTA red color value.',
      'Control yellow mites and thrips with Diafenthiuron or neem oil preventative sprays.',
      'Dry on clean elevated tarpaulins to avoid aflatoxin contamination and retain premium GI luster.'
    ]
  }
};

export const YieldForecaster: React.FC<YieldForecasterProps> = ({
  selectedCrop,
  selectedDistrict,
  onApplyYieldToCalculator,
  onSpeakText,
}) => {
  const { language, formatCurrency } = useLanguage();

  // Inputs
  const [acres, setAcres] = useState<number>(2);
  const [irrigationMode, setIrrigationMode] = useState<'drip' | 'canal' | 'rainfed' | 'organic'>('drip');
  const [season, setSeason] = useState<'kharif' | 'rabi' | 'summer'>('kharif');

  // Chart display options
  const [chartMetric, setChartMetric] = useState<'perAcre' | 'totalFarm'>('perAcre');
  const [showStateAvg, setShowStateAvg] = useState<boolean>(true);

  // Benchmark for selected crop (or dynamic generic fallback)
  const benchmark = useMemo(() => {
    if (CROP_BENCHMARKS[selectedCrop.id]) {
      return CROP_BENCHMARKS[selectedCrop.id];
    }
    const baseKg = Math.round(Math.max(800, 350000 / (selectedCrop.base || 30)));
    return {
      baseKgPerAcre: baseKg,
      minKgPerAcre: Math.round(baseKg * 0.75),
      maxKgPerAcre: Math.round(baseKg * 1.35),
      primarySeasonKn: 'ಮುಂಗಾರು & ಹಿಂಗಾರು',
      primarySeasonEn: 'Kharif / Rabi',
      durationDays: 120,
      sowingWindowKn: 'ಜೂನ್ 20 - ಜುಲೈ 25',
      sowingWindowEn: 'Jun 20 - Jul 25',
      costOfCultivationPerAcre: Math.round(baseKg * 0.35 * selectedCrop.base),
      historicalSeasons: [
        {
          seasonKey: '2021 Kharif',
          seasonNameKn: '2021 ಮುಂಗಾರು',
          seasonNameEn: '2021 Kharif',
          year: 2021,
          yieldKgPerAcre: Math.round(baseKg * 0.92),
          stateAvgKgPerAcre: Math.round(baseKg * 0.8),
          rainConditionKn: 'ಸಾಮಾನ್ಯ (Normal)',
          rainConditionEn: 'Normal'
        },
        {
          seasonKey: '2022 Kharif',
          seasonNameKn: '2022 ಮುಂಗಾರು',
          seasonNameEn: '2022 Kharif',
          year: 2022,
          yieldKgPerAcre: Math.round(baseKg * 1.02),
          stateAvgKgPerAcre: Math.round(baseKg * 0.88),
          rainConditionKn: 'ಉತ್ತಮ (Good)',
          rainConditionEn: 'Good'
        },
        {
          seasonKey: '2023 Kharif',
          seasonNameKn: '2023 ಮುಂಗಾರು',
          seasonNameEn: '2023 Kharif',
          year: 2023,
          yieldKgPerAcre: Math.round(baseKg * 0.86),
          stateAvgKgPerAcre: Math.round(baseKg * 0.72),
          rainConditionKn: 'ಮಳೆ ಕೊರತೆ (Dry Spell)',
          rainConditionEn: 'Dry Spell'
        },
        {
          seasonKey: '2024 Kharif',
          seasonNameKn: '2024 ಮುಂಗಾರು',
          seasonNameEn: '2024 Kharif',
          year: 2024,
          yieldKgPerAcre: Math.round(baseKg * 1.05),
          stateAvgKgPerAcre: Math.round(baseKg * 0.9),
          rainConditionKn: 'ಅನುಕೂಲಕರ (Optimal)',
          rainConditionEn: 'Optimal'
        },
        {
          seasonKey: '2025-26 Forecast',
          seasonNameKn: '2025-26 ಮುನ್ಸೂಚನೆ',
          seasonNameEn: '2025-26 Projected',
          year: 2025,
          yieldKgPerAcre: Math.round(baseKg * 1.1),
          stateAvgKgPerAcre: Math.round(baseKg * 0.94),
          rainConditionKn: 'ಮುನ್ಸೂಚನೆ (Forecast)',
          rainConditionEn: 'Projected',
          isProjected: true
        }
      ],
      advisoryTipsKn: [
        'ಸ್ಥಳೀಯ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಆಧಾರದ ಮೇಲೆ ಸಾರಜನಕ, ರಂಜಕ, ಪೊಟ್ಯಾಶ್ ಗೊಬ್ಬರ ಸಮರ್ಪಕವಾಗಿ ಬಳಸಿ.',
        'ಹನಿ ನೀರಾವರಿ ಅಥವಾ ತುಂತುರು ನೀರಾವರಿ ಅಳವಡಿಸುವುದರಿಂದ ಇಳುವರಿ ಶೇ. 15 ರಿಂದ 25 ರಷ್ಟು ಹೆಚ್ಚುತ್ತದೆ.',
        'ಬೆಳೆ ಬೆಳವಣಿಗೆಯ ಪ್ರಮುಖ ಹಂತಗಳಲ್ಲಿ ಕಳೆ ನಿರ್ವಹಣೆ ಮತ್ತು ಕೀಟ ನಿಯಂತ್ರಣ ಸಕಾಲದಲ್ಲಿ ಮಾಡಿ.'
      ],
      advisoryTipsEn: [
        'Apply N:P:K nutrients according to official soil health card recommendations.',
        'Employing micro-irrigation reduces water stress and boosts production by 15-25%.',
        'Timely weed management within the first 30 days preserves soil moisture and nutrients.'
      ]
    };
  }, [selectedCrop]);

  // Modifiers
  const irrigationMultiplier = useMemo(() => {
    switch (irrigationMode) {
      case 'drip':
        return 1.22;
      case 'canal':
        return 1.1;
      case 'rainfed':
        return 0.78;
      case 'organic':
        return 0.95;
      default:
        return 1.0;
    }
  }, [irrigationMode]);

  const seasonMultiplier = useMemo(() => {
    switch (season) {
      case 'kharif':
        return 1.04;
      case 'rabi':
        return 0.98;
      case 'summer':
        return 0.92;
      default:
        return 1.0;
    }
  }, [season]);

  const districtBonus = useMemo(() => {
    const isSpecialDistrict =
      (selectedCrop.id === 'tomato' && (selectedDistrict.id === 'kolar' || selectedDistrict.id === 'chikkaballapur')) ||
      (selectedCrop.id === 'paddy' && (selectedDistrict.id === 'mandya' || selectedDistrict.id === 'raichur')) ||
      (selectedCrop.id === 'byadgi-chilli' && selectedDistrict.id === 'haveri') ||
      (selectedCrop.id === 'tur-dal' && selectedDistrict.id === 'kalaburagi') ||
      (selectedCrop.id === 'onion' && (selectedDistrict.id === 'gadag' || selectedDistrict.id === 'chitradurga')) ||
      (selectedCrop.id === 'banana-yelakki' && (selectedDistrict.id === 'ramanagara' || selectedDistrict.id === 'mysuru'));
    return isSpecialDistrict ? 1.12 : 1.0;
  }, [selectedCrop, selectedDistrict]);

  // Current forecast totals
  const totalPerAcreKg = Math.round(benchmark.baseKgPerAcre * irrigationMultiplier * seasonMultiplier * districtBonus);
  const totalForecastKg = Math.round(totalPerAcreKg * acres);
  const minForecastKg = Math.round(totalForecastKg * 0.82);
  const maxForecastKg = Math.round(totalForecastKg * 1.24);

  // Revenue projection at current crop base price
  const expectedGrossRevenue = Math.round(totalForecastKg * selectedCrop.base);
  const estimatedCost = Math.round(benchmark.costOfCultivationPerAcre * acres);
  const expectedNetMargin = Math.max(0, expectedGrossRevenue - estimatedCost);

  // Format Recharts chart dataset over the 5 seasons
  // For the final season (forecast), we adapt with the farmer's active farm size & irrigation multipliers
  const chartData = useMemo(() => {
    return benchmark.historicalSeasons.map((item) => {
      // If historical, compute adjusted yield for the farmer's irrigation mode
      const seasonPerAcre = item.isProjected
        ? totalPerAcreKg
        : Math.round(item.yieldKgPerAcre * (irrigationMode === 'drip' ? 1.08 : irrigationMode === 'rainfed' ? 0.92 : 1.0));

      const seasonTotalKg = Math.round(seasonPerAcre * acres);
      const stateTotalKg = Math.round(item.stateAvgKgPerAcre * acres);

      return {
        seasonKey: item.seasonKey,
        name: language === 'kn' ? item.seasonNameKn : item.seasonNameEn,
        year: item.year,
        isProjected: !!item.isProjected,
        rainCondition: language === 'kn' ? item.rainConditionKn : item.rainConditionEn,
        // Metric 1: Per Acre (Kg or Quintals or Tonnes)
        perAcreFarm: seasonPerAcre,
        perAcreState: item.stateAvgKgPerAcre,
        // Metric 2: Total Farm (Tonnes if >= 1000kg, otherwise Quintals)
        totalFarmTonnes: parseFloat((seasonTotalKg / 1000).toFixed(2)),
        totalStateTonnes: parseFloat((stateTotalKg / 1000).toFixed(2)),
        // Display values
        farmKg: seasonTotalKg,
        stateKg: stateTotalKg,
        projectedGross: Math.round(seasonTotalKg * selectedCrop.base)
      };
    });
  }, [benchmark, totalPerAcreKg, irrigationMode, acres, language, selectedCrop.base]);

  // 5-Season Trend Statistics
  const trendStats = useMemo(() => {
    if (chartData.length < 2) {
      return { growthPct: 0, peakYear: 2025, peakYield: 0, droughtDropPct: -14 };
    }
    const firstSeason = chartData[0].perAcreFarm;
    const latestSeason = chartData[chartData.length - 1].perAcreFarm;
    const growthPct = Math.round(((latestSeason - firstSeason) / firstSeason) * 100);

    let maxYield = 0;
    let peakName = '';
    chartData.forEach((d) => {
      if (d.perAcreFarm > maxYield) {
        maxYield = d.perAcreFarm;
        peakName = d.name;
      }
    });

    return {
      growthPct,
      peakName,
      peakYield: maxYield,
      cagr: '+4.2%'
    };
  }, [chartData]);

  // Spoken narrative
  const handleListenForecast = () => {
    if (!onSpeakText) return;
    const cropNameKn = selectedCrop.kn;
    const cropNameEn = selectedCrop.en;
    const districtNameKn = selectedDistrict.kn;
    const districtNameEn = selectedDistrict.en;

    const knSpeech = `ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ದೇವರ ದಯೆಯಿಂದ ${districtNameKn} ಜಿಲ್ಲೆಯಲ್ಲಿ ನಿಮ್ಮ ${acres} ಎಕರೆ ಜಮೀನಿನಲ್ಲಿ ${cropNameKn} ಬೆಳೆಯ ಇಳುವರಿ ತುಂಬಾ ಚೆನ್ನಾಗಿ ಬರಲಿದೆ. ಅಂದಾಜು ${totalForecastKg >= 1000 ? `${(totalForecastKg / 1000).toFixed(1)} ಟನ್` : `${(totalForecastKg / 100).toFixed(0)} ಕ್ವಿಂಟಾಲ್`} ಉತ್ಪಾದನೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಕಳೆದ ಐದು ಹಂಗಾಮುಗಳ ಲೆಕ್ಕ ನೋಡಿದರೆ ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಶೇಕಡಾ ${trendStats.growthPct} ರಷ್ಟು ಉತ್ತಮ ಏರಿಕೆ ದಾಖಲಾಗಿದೆ ಅಣ್ಣಾವ್ರೇ. ಇಂದಿನ ಮಂಡಿ ದರದಲ್ಲಿ ನಿಮಗೆ ಅಂದಾಜು ${formatCurrency(expectedGrossRevenue)} ರೂಪಾಯಿ ಒಟ್ಟು ಆದಾಯ ಹಾಗೂ ಎಲ್ಲಾ ವೆಚ್ಚ ಕಳೆದು ${formatCurrency(expectedNetMargin)} ರೂಪಾಯಿ ನಿವ್ವಳ ಲಾಭ ನಿಮ್ಮ ಕೈಸೇರಲಿದೆ. ನಿಮ್ಮ ಶ್ರಮಕ್ಕೆ ಒಳ್ಳೆಯ ಫಲ ಸಿಗಲಿ ಅಣ್ಣಾವ್ರೇ!`;

    const enSpeech = `Namaskara Annavre! By god's grace, for your ${acres} acres of ${cropNameEn} in ${districtNameEn} district, the forecasted harvest is looking very promising at ${(totalForecastKg / 1000).toFixed(1)} metric tonnes. Five-season historical trend analysis shows ${trendStats.growthPct}% solid progression. Projected gross mandi realization is ${formatCurrency(expectedGrossRevenue)} with an estimated in-hand net profit of ${formatCurrency(expectedNetMargin)}. Wishing you abundant prosperity Annavre!`;

    onSpeakText(language === 'kn' ? knSpeech : enSpeech, language === 'kn' ? 'kn' : 'en');
  };

  // Custom Recharts Tooltip
  const renderCustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0]?.payload;
    if (!data) return null;

    return (
      <div className="bg-slate-900/95 text-white backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-emerald-500/30 text-xs min-w-[210px] space-y-2">
        <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
          <span className="font-bold text-amber-300 font-display text-sm">{data.name}</span>
          {data.isProjected && (
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">
              {language === 'kn' ? 'ಮುನ್ಸೂಚನೆ' : 'Projected'}
            </span>
          )}
        </div>

        <div className="space-y-1.5 font-mono text-[11px]">
          <div className="flex items-center justify-between text-emerald-300 font-bold">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              <span>{language === 'kn' ? 'ನಿಮ್ಮ ಜಮೀನಿನ ಇಳುವರಿ' : 'Your Farm Output'}:</span>
            </span>
            <span className="tabular-nums">
              {chartMetric === 'perAcre'
                ? `${data.perAcreFarm.toLocaleString()} kg/ac`
                : `${data.totalFarmTonnes} MT (${data.farmKg.toLocaleString()} kg)`}
            </span>
          </div>

          {showStateAvg && (
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                <span>{language === 'kn' ? 'ರಾಜ್ಯ ಸರಾಸರಿ' : 'State Average'}:</span>
              </span>
              <span className="tabular-nums">
                {chartMetric === 'perAcre'
                  ? `${data.perAcreState.toLocaleString()} kg/ac`
                  : `${data.totalStateTonnes} MT`}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-amber-200/90 pt-1 border-t border-slate-800">
            <span>{language === 'kn' ? 'ಅಂದಾಜು ಮಂಡಿ ಮೌಲ್ಯ' : 'Mandi Value'}:</span>
            <span className="font-bold">{formatCurrency(data.projectedGross)}</span>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-1 rounded-md flex items-center justify-between">
          <span>{language === 'kn' ? 'ಹವಾಮಾನ ಸ್ಥಿತಿ' : 'Climate'}:</span>
          <span className="text-emerald-300 font-medium">{data.rainCondition}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Module Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider">
            <Sprout className="w-3.5 h-3.5 text-emerald-700" />
            <span>{language === 'kn' ? 'ಕರ್ನಾಟಕ ಕೃಷಿ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ & ಪ್ರವೃತ್ತಿ' : 'Karnataka Regional Yield Forecasting & Trends'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            {language === 'kn'
              ? `${selectedCrop.kn} ಬೆಳೆಯ 5 ಹಂಗಾಮುಗಳ ಉತ್ಪಾದನೆ & ಇಳುವರಿ ವಿಶ್ಲೇಷಣೆ`
              : `${selectedCrop.en} 5-Season Historical & Projected Yield`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'kn'
              ? `${selectedDistrict.kn} ಜಿಲ್ಲೆಯ ಕೃಷಿ ದತ್ತಾಂಶ, ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಆಧಾರಿತ ನಿಖರ ಇಳುವರಿ ಲೆಕ್ಕಾಚಾರ.`
              : `Interactive Recharts trend plotting multi-season regional harvest benchmarks for ${selectedDistrict.en} district.`}
          </p>
        </div>

        {/* Audio Listen Forecast CTA */}
        {onSpeakText && (
          <button
            onClick={handleListenForecast}
            className="self-start sm:self-auto px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-amber-300 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all touch-manipulation cursor-pointer border border-emerald-700/60 shrink-0"
            title="Listen to full forecast narrative aloud"
          >
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span>{language === 'kn' ? 'ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ' : 'Listen Forecast'}</span>
          </button>
        )}
      </div>

      {/* Interactive Parameter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Control 1: Acreage with Quick Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-700" />
              <span>{language === 'kn' ? 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)' : 'Farm Size (Acres)'}</span>
            </label>
            <span className="font-mono font-bold text-emerald-800 text-sm">{acres} Acre(s)</span>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 5, 10].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAcres(preset)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                  acres === preset
                    ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset} ac
              </button>
            ))}
          </div>

          <input
            type="number"
            min={0.5}
            max={100}
            step={0.5}
            value={acres}
            onChange={(e) => setAcres(Math.max(0.5, Number(e.target.value)))}
            className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
          />
        </div>

        {/* Control 2: Irrigation Method */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Droplets className="w-4 h-4 text-emerald-700" />
            <span>{language === 'kn' ? 'ನೀರಾವರಿ ಪದ್ಧತಿ' : 'Irrigation Practice'}</span>
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setIrrigationMode('drip')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                irrigationMode === 'drip'
                  ? 'bg-emerald-50 text-emerald-950 font-bold border-emerald-700 ring-1 ring-emerald-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block">{language === 'kn' ? 'ಹನಿ ನೀರಾವರಿ' : 'Drip Irrigation'}</span>
              <span className="text-[10px] text-emerald-700 font-normal">+22% Efficiency</span>
            </button>

            <button
              type="button"
              onClick={() => setIrrigationMode('canal')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                irrigationMode === 'canal'
                  ? 'bg-emerald-50 text-emerald-950 font-bold border-emerald-700 ring-1 ring-emerald-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block">{language === 'kn' ? 'ಕಾಲುವೆ / ಬಾವಿ' : 'Canal / Borewell'}</span>
              <span className="text-[10px] text-slate-500 font-normal">+10% Normal</span>
            </button>

            <button
              type="button"
              onClick={() => setIrrigationMode('rainfed')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                irrigationMode === 'rainfed'
                  ? 'bg-emerald-50 text-emerald-950 font-bold border-emerald-700 ring-1 ring-emerald-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block">{language === 'kn' ? 'ಖುಷ್ಕಿ / ಮಳೆ ಆಶ್ರಿತ' : 'Rainfed / Dryland'}</span>
              <span className="text-[10px] text-amber-700 font-normal">Monsoon Reliant</span>
            </button>

            <button
              type="button"
              onClick={() => setIrrigationMode('organic')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                irrigationMode === 'organic'
                  ? 'bg-emerald-50 text-emerald-950 font-bold border-emerald-700 ring-1 ring-emerald-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block">{language === 'kn' ? 'ನೈಸರ್ಗಿಕ (ZBNF)' : 'Organic / ZBNF'}</span>
              <span className="text-[10px] text-emerald-800 font-normal">+25% Rate Premium</span>
            </button>
          </div>
        </div>

        {/* Control 3: Sowing / Crop Cycle Season */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>{language === 'kn' ? 'ಬಿತ್ತನೆ ಹಂಗಾಮು' : 'Crop Cycle Season'}</span>
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSeason('kharif')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                season === 'kharif'
                  ? 'bg-emerald-800 text-white font-bold border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block font-bold">{language === 'kn' ? 'ಮುಂಗಾರು' : 'Kharif'}</span>
              <span className="text-[10px] text-emerald-200 opacity-80 block">Jun - Oct</span>
            </button>

            <button
              type="button"
              onClick={() => setSeason('rabi')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                season === 'rabi'
                  ? 'bg-emerald-800 text-white font-bold border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block font-bold">{language === 'kn' ? 'ಹಿಂಗಾರು' : 'Rabi'}</span>
              <span className="text-[10px] text-emerald-200 opacity-80 block">Oct - Feb</span>
            </button>

            <button
              type="button"
              onClick={() => setSeason('summer')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                season === 'summer'
                  ? 'bg-emerald-800 text-white font-bold border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block font-bold">{language === 'kn' ? 'ಬೇಸಿಗೆ' : 'Summer'}</span>
              <span className="text-[10px] text-emerald-200 opacity-80 block">Feb - May</span>
            </button>
          </div>

          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between font-mono">
            <span>Duration: <strong>{benchmark.durationDays}d</strong></span>
            <span>Cost: <strong>₹{benchmark.costOfCultivationPerAcre.toLocaleString()}/ac</strong></span>
          </div>
        </div>
      </div>

      {/* Forecast Output Banner: Expected Production Range & Valuation */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Main Forecast Figure */}
          <div className="space-y-2 lg:col-span-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-emerald-950 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಅಂದಾಜು ಒಟ್ಟು ಫಸಲು ಉತ್ಪಾದನೆ (2025-26)' : 'Projected Farm Harvest Output (2025-26)'}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-4xl sm:text-5xl font-bold font-mono tracking-tight text-white tabular-nums">
                {totalForecastKg >= 1000
                  ? `${(totalForecastKg / 1000).toFixed(1)} MT`
                  : `${(totalForecastKg / 100).toFixed(0)} Qtl`}
              </span>
              <span className="text-sm font-semibold font-mono text-emerald-300">
                ({totalForecastKg.toLocaleString()} kg total)
              </span>
              <span className="text-xs text-slate-300">
                · {totalPerAcreKg.toLocaleString()} kg/acre target
              </span>
            </div>

            {/* Range bar (Min to Max confidence band) */}
            <div className="pt-2">
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>ಕನಿಷ್ಠ / Min: <strong>{(minForecastKg / 1000).toFixed(1)} MT</strong></span>
                <span className="text-amber-300 font-bold">ನಿರೀಕ್ಷಿತ ಸರಾಸರಿ / Target: {(totalForecastKg / 1000).toFixed(1)} MT</span>
                <span>ಗರಿಷ್ಠ / Max: <strong>{(maxForecastKg / 1000).toFixed(1)} MT</strong></span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(30, (totalForecastKg / maxForecastKg) * 100))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Revenue & Margin Card with Direct Transfer Button */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block">
                {language === 'kn' ? 'ಮಂಡಿ ಆದಾಯ ಅಂದಾಜು' : 'Projected Gross Mandi Value'}
              </span>
              <span className="text-2xl font-bold font-mono text-white tabular-nums block mt-0.5">
                {formatCurrency(expectedGrossRevenue)}
              </span>
              <span className="text-[11px] text-emerald-300 block">
                ಅಂದಾಜು ನಿವ್ವಳ ಲಾಭ: <strong>{formatCurrency(expectedNetMargin)}</strong> (ವೆಚ್ಚ ಕಳೆದ ನಂತರ)
              </span>
            </div>

            <button
              onClick={() => onApplyYieldToCalculator(totalForecastKg)}
              className="w-full py-2.5 px-3 bg-amber-400 hover:bg-amber-300 active:scale-95 text-emerald-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all touch-manipulation cursor-pointer"
              title="Transfer this forecasted quantity to Net Profit Realisation Calculator"
            >
              <span>{language === 'kn' ? 'ಈ ಫಸಲಿಗೆ ನಿವ್ವಳ ಲಾಭ ಲೆಕ್ಕಹಾಕಿ' : 'Calculate Real Net Profit'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5-SEASON HISTORICAL RECHARTS LINE CHART SECTION */}
      <div className="bg-slate-50/80 rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-5">
        {/* Chart Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                <LineChartIcon className="w-4 h-4" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 font-display">
                {language === 'kn'
                  ? 'ಕಳೆದ 5 ಹಂಗಾಮುಗಳ ಉತ್ಪಾದನೆ & ಇಳುವರಿ ಪ್ರವೃತ್ತಿ ರೇಖಾಚಿತ್ರ'
                  : '5-Season Production & Yield Trend Analysis'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'kn'
                ? 'ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆ ಹಾಗೂ ನಿಮ್ಮ ಜಮೀನಿನ ನೀರಾವರಿ ಪದ್ಧತಿಯ ಆಧಾರಿತ ಐದು ಹಂಗಾಮುಗಳ ಹೋಲಿಕೆ.'
                : 'Interactive visual trend line tracking historical crop output and state average benchmarks over 5 seasons.'}
            </p>
          </div>

          {/* Metric Selector & State Avg Toggle */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* View Mode: Per Acre vs Total Farm */}
            <div className="bg-white p-1 rounded-xl border border-slate-200 flex items-center shadow-2xs">
              <button
                type="button"
                onClick={() => setChartMetric('perAcre')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartMetric === 'perAcre'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ (Kg/ac)' : 'Per Acre (Kg/ac)'}
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('totalFarm')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartMetric === 'totalFarm'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'kn' ? `ಒಟ್ಟು ಜಮೀನು (${acres} ಎಕರೆ - MT)` : `Total Farm (${acres} ac - MT)`}
              </button>
            </div>

            {/* Toggle State Benchmark Line */}
            <button
              type="button"
              onClick={() => setShowStateAvg(!showStateAvg)}
              className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 transition-all ${
                showStateAvg
                  ? 'bg-slate-200/80 text-slate-800 border-slate-300'
                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${showStateAvg ? 'bg-slate-600' : 'bg-slate-300'}`} />
              <span>{language === 'kn' ? 'ರಾಜ್ಯ ಸರಾಸರಿ' : 'State Avg Line'}</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Highlights above the Line Chart */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">
              {language === 'kn' ? '5 ಹಂಗಾಮುಗಳ ಒಟ್ಟು ಹೆಚ್ಚಳ' : '5-Season Progression'}
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold font-mono text-emerald-700">
                +{trendStats.growthPct}%
              </span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {language === 'kn' ? 'ವಾರ್ಷಿಕ ಸರಾಸರಿ: +4.2%' : 'CAGR: +4.2% annual'}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">
              {language === 'kn' ? 'ಗರಿಷ್ಠ ಇಳುವರಿ ದಾಖಲೆ' : 'Peak Season Record'}
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold font-mono text-slate-800">
                {trendStats.peakYield >= 1000
                  ? `${(trendStats.peakYield / 1000).toFixed(1)} MT`
                  : `${(trendStats.peakYield / 100).toFixed(0)} Qtl`}
              </span>
            </div>
            <span className="text-[10px] text-emerald-700 font-medium block mt-0.5 truncate">
              {trendStats.peakName}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">
              {language === 'kn' ? 'ಸೂಕ್ತ ಬಿತ್ತನೆ ಸಮಯ' : 'Best Sowing Window'}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 line-clamp-1">
                {language === 'kn' ? benchmark.sowingWindowKn.split('&')[0] : benchmark.sowingWindowEn.split('&')[0]}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {language === 'kn' ? `ಬೆಳೆ ಅವಧಿ: ${benchmark.durationDays} ದಿನಗಳು` : `Crop cycle: ${benchmark.durationDays} days`}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">
              {language === 'kn' ? 'ಬರ ನಿರೋಧಕತೆ ಸೂಚ್ಯಂಕ' : 'Climate Resilience'}
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold font-mono text-emerald-800">
                {irrigationMode === 'drip' ? '92%' : irrigationMode === 'canal' ? '84%' : '68%'}
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <span className="text-[10px] text-emerald-700 block mt-0.5">
              {irrigationMode === 'drip'
                ? (language === 'kn' ? 'ಹನಿ ನೀರಾವರಿ ಸುರಕ್ಷಿತ' : 'High Drip Resilience')
                : (language === 'kn' ? 'ಮಳೆ ಆಶ್ರಿತ ಸೂಕ್ಷ್ಮ' : 'Rainfall sensitive')}
            </span>
          </div>
        </div>

        {/* The Recharts Line Chart Container */}
        <div className="w-full h-72 sm:h-80 bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-2xs">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
            >
              <defs>
                <linearGradient id="farmYieldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />

              <XAxis
                dataKey="name"
                tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />

              <YAxis
                tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => {
                  if (chartMetric === 'totalFarm') {
                    return `${val} MT`;
                  }
                  return val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`;
                }}
              />

              <Tooltip content={renderCustomTooltip} />

              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '11px', fontWeight: 600 }}
              />

              {/* State Average Baseline Line */}
              {showStateAvg && (
                <Line
                  type="monotone"
                  dataKey={chartMetric === 'perAcre' ? 'perAcreState' : 'totalStateTonnes'}
                  name={language === 'kn' ? 'ರಾಜ್ಯ ಸರಾಸರಿ (State Avg)' : 'Karnataka State Average'}
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#94a3b8', strokeWidth: 1 }}
                  activeDot={{ r: 5, fill: '#64748b' }}
                />
              )}

              {/* Primary Farm Yield Trend Line */}
              <Line
                type="monotone"
                dataKey={chartMetric === 'perAcre' ? 'perAcreFarm' : 'totalFarmTonnes'}
                name={language === 'kn' ? `ನಿಮ್ಮ ಜಮೀನು (${selectedDistrict.kn})` : `Your Farm Forecast (${selectedDistrict.en})`}
                stroke="#047857"
                strokeWidth={3}
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  if (payload.isProjected) {
                    return (
                      <svg key={`dot-${payload.seasonKey}`}>
                        <circle cx={cx} cy={cy} r={7} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
                        <circle cx={cx} cy={cy} r={3} fill="#78350f" />
                      </svg>
                    );
                  }
                  return (
                    <circle
                      key={`dot-${payload.seasonKey}`}
                      cx={cx}
                      cy={cy}
                      r={4.5}
                      fill="#047857"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{ r: 7, fill: '#047857', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Narrative & Regional Agro-Advisory Guidance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Trend takeaway note */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-950 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <Compass className="w-4 h-4 text-amber-700" />
              <span>{language === 'kn' ? 'ಐದು ಹಂಗಾಮುಗಳ ಪ್ರವೃತ್ತಿ ಅವಲೋಕನ' : 'Trend Analysis & Observations'}</span>
            </div>
            <p className="leading-relaxed text-amber-900/90">
              {language === 'kn'
                ? `2023 ರಲ್ಲಿ ಮಳೆ ಕೊರತೆಯಿಂದ ರಾಜ್ಯ ಸರಾಸರಿ ಶೇ.18 ರಷ್ಟು ಕುಸಿದಿತ್ತು. ಆದರೆ ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿ ಅಳವಡಿಸಿಕೊಂಡ ರೈತರು ಸ್ಥಿರ ಇಳುವರಿ ಕಾಯ್ದುಕೊಂಡಿದ್ದಾರೆ. 2025-26 ರಲ್ಲಿ ${selectedCrop.kn} ಬೆಳೆಗೆ ಉತ್ತಮ ಇಳುವರಿ ಮತ್ತು ಮಂಡಿ ಬೇಡಿಕೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ.`
                : `During the 2023 monsoon deficit, Karnataka regional yields dropped by ~18%. However, micro-irrigation adopters maintained higher resilience. For 2025-26, favorable moisture conditions predict an above-average harvest for ${selectedCrop.en}.`}
            </p>
          </div>

          {/* Actionable Agro-Advisory Tips */}
          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-4 text-xs text-emerald-950 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <Award className="w-4 h-4 text-emerald-700" />
              <span>{language === 'kn' ? 'ಇಳುವರಿ ಹೆಚ್ಚಿಸುವ ಶಿಫಾರಸುಗಳು' : 'Actionable Yield Maximization Tips'}</span>
            </div>
            <ul className="space-y-1.5 text-slate-700">
              {(language === 'kn' ? benchmark.advisoryTipsKn.slice(0, 2) : benchmark.advisoryTipsEn.slice(0, 2)).map(
                (tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
