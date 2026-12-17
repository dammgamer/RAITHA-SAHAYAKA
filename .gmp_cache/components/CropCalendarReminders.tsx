import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Crop, District } from '../data/raithaData';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ExternalLink,
  Download,
  Sparkles,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Tag,
  Share2,
  Volume2,
  Sliders,
  Check,
  CalendarCheck,
  Sprout,
  ArrowRight
} from 'lucide-react';

export type ActivityType =
  | 'fertilizer'
  | 'spray'
  | 'harvest'
  | 'irrigation'
  | 'weeding'
  | 'custom';

export interface FarmReminderItem {
  id: string;
  cropId: string;
  cropGlyph: string;
  cropNameKn: string;
  cropNameEn: string;
  activityType: ActivityType;
  titleKn: string;
  titleEn: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  notesKn?: string;
  notesEn?: string;
  districtId: string;
  completed: boolean;
  createdAt: number;
  stageName?: string;
}

interface CropCalendarRemindersProps {
  selectedCrop: Crop;
  selectedDistrict: District;
  onSpeakText?: (text: string, lang?: string) => void;
}

const STORAGE_KEY = 'raitha_farm_reminders_v1';
const PLANTING_DATE_STORAGE_KEY = 'raitha_farm_crop_planting_dates_v1';

// Standard agronomic milestone definition
interface AgronomicMilestone {
  stageKn: string;
  stageEn: string;
  das: number; // Days After Sowing / Planting
  activityType: ActivityType;
  titleKn: string;
  titleEn: string;
  notesKn: string;
  notesEn: string;
  time: string;
}

// Full-cycle agronomic schedules by crop group
const AGRONOMIC_CYCLES: Record<string, AgronomicMilestone[]> = {
  Vegetables: [
    {
      stageKn: 'ಮೊದಲ ಗೊಬ್ಬರ (ಬೆಳವಣಿಗೆ)',
      stageEn: 'Basal / Vegetative Top Dressing',
      das: 15,
      activityType: 'fertilizer',
      titleKn: 'ಮೊದಲ ರಸಗೊಬ್ಬರ (NPK 19:19:19)',
      titleEn: '1st Top Dressing (NPK 19:19:19)',
      notesKn: 'ಗಿಡದ ಶೀಘ್ರ ಬೆಳವಣಿಗೆಗೆ 19:19:19 ಜಲವಿಲೀನ ಗೊಬ್ಬರವನ್ನು ಬುಡಕ್ಕೆ ಹಾಯಿಸಿ.',
      notesEn: 'Apply water-soluble 19:19:19 around root zone before morning irrigation.',
      time: '08:00',
    },
    {
      stageKn: 'ಕಳೆ ಕೀಳುವುದು & ಬುಡ ಮಣ್ಣು',
      stageEn: 'Weeding & Earthing Up',
      das: 25,
      activityType: 'weeding',
      titleKn: 'ಕಳೆ ಕೀಳುವುದು & ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸುವುದು',
      titleEn: 'Weeding & Inter-Cultivation Earthing Up',
      notesKn: 'ಸಾಲುಗಳ ನಡುವಿನ ಕಳೆ ತೆಗೆದು, ಬಲವಾದ ಬೇರುಗಳಿಗೆ ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸಿ.',
      notesEn: 'Clear intra-row weeds and earth up root mounds to support vigorous root growth.',
      time: '09:00',
    },
    {
      stageKn: 'ಹೂ ಬಿಡುವ ಹಂತ (ಬೂಸ್ಟರ್)',
      stageEn: 'Flowering & Foliar Boost',
      das: 40,
      activityType: 'spray',
      titleKn: 'ಹೂವು ಉದುರುವಿಕೆ ತಡೆ ಸಿಂಪಡಣೆ (0:52:34 + ಬೋರಾನ್)',
      titleEn: 'Flowering & Fruit Retention Spray (0:52:34 + Boron)',
      notesKn: 'ಹೂವು ಹೆಚ್ಚಿಸಲು ಮತ್ತು ಉದುರುವುದನ್ನು ತಡೆಯಲು 0:52:34 ಜೊತೆಗೆ ಬೋರಾನ್ ಸಿಂಪಡಿಸಿ.',
      notesEn: 'Spray 0:52:34 with micronutrient Boron to maximize bloom count and set.',
      time: '07:30',
    },
    {
      stageKn: 'ಕೀಟ & ರೋಗ ಸಂರಕ್ಷಣೆ',
      stageEn: 'Pest & Blight Defense',
      das: 55,
      activityType: 'spray',
      titleKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು & ಬ್ಲೈಟ್ ತಡೆ ಸಿಂಪಡಣೆ',
      titleEn: 'Fruit Borer & Early Blight Protective Spray',
      notesKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ಮತ್ತು ಬೂದಿ ರೋಗ ತಡೆಗಟ್ಟಲು ನಿಗದಿತ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ.',
      notesEn: 'Preventative systemic spray for fruit borer and fungal leaf spots.',
      time: '07:00',
    },
    {
      stageKn: 'ಪಕ್ವತೆ & ಕಟಾವು ಪ್ರಾರಂಭ',
      stageEn: 'Peak Harvest Window',
      das: 75,
      activityType: 'harvest',
      titleKn: 'ಪ್ರಮುಖ ಕಟಾವು & ಎಪಿಎಂಸಿ ಮಂಡಿ ಸಾಗಣೆ',
      titleEn: 'Commercial Crop Harvest & Mandi Dispatch',
      notesKn: 'ಬೆಳೆಯನ್ನು ಸರಿಯಾದ ಬಲಿತ ಹಂತದಲ್ಲಿ ಕಟಾವು ಮಾಡಿ, ಗಿಡ್ಡ ಕ್ರೇಟುಗಳಲ್ಲಿ ಗ್ರೇಡಿಂಗ್ ಮಾಡಿ.',
      notesEn: 'Harvest peak produce; grade into uniform crates and arrange transport to APMC.',
      time: '06:30',
    },
  ],
  'Cereals & Millets': [
    {
      stageKn: 'ಮೊದಲ ಮೇಲುಗೊಬ್ಬರ',
      stageEn: 'Vegetative Tillering & Urea Top Dressing',
      das: 20,
      activityType: 'fertilizer',
      titleKn: 'ಯೂರಿಯಾ & ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಮೇಲುಗೊಬ್ಬರ',
      titleEn: 'Urea & Zinc Sulphate Tillering Top Dressing',
      notesKn: 'ಹೆಚ್ಚು ಕವಲುಗಳು ಒಡೆಯಲು ಯೂರಿಯಾ ಜೊತೆಗೆ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಹಾಕಿ ನೀರು ಹಾಯಿಸಿ.',
      notesEn: 'Apply urea top dressing with zinc sulphate to promote profuse tillering.',
      time: '08:00',
    },
    {
      stageKn: 'ಕಳೆ ನಿರ್ವಹಣೆ',
      stageEn: 'Inter-Cultivation Weeding',
      das: 32,
      activityType: 'weeding',
      titleKn: 'ಎಡೆಕುಂಟೆ ಹೊಡೆಯುವುದು & ಕಳೆ ಕೀಳುವುದು',
      titleEn: 'Inter-cultivation & Manual Weeding',
      notesKn: 'ಎಡೆಕುಂಟೆ ಹೊಡೆದು ಸಾಲುಗಳಲ್ಲಿನ ಕಳೆ ನಿರ್ಮೂಲನೆ ಮಾಡಿ ಮಣ್ಣನ್ನು ಸಡಿಲಗೊಳಿಸಿ.',
      notesEn: 'Run inter-cultivation blade harrow and clear remaining stubborn weeds.',
      time: '08:30',
    },
    {
      stageKn: 'ತೆನೆ ಮೂಡುವ ಹಂತ',
      stageEn: 'Panicle / Boot Leaf Stage',
      das: 55,
      activityType: 'fertilizer',
      titleKn: 'ಪೊಟ್ಯಾಷ್ (MOP) & ಬೋರಾನ್ ಸಿಂಪಡಣೆ',
      titleEn: 'Potash (MOP) & Boron Grain Filling Boost',
      notesKn: 'ಕಾಳುಗಳು ಗಟ್ಟಿಯಾಗಲು ಮತ್ತು ಹೊಳಪು ಬರಲು ಪೊಟ್ಯಾಷ್ ಗೊಬ್ಬರ ನೀಡಿ.',
      notesEn: 'Provide MOP top dressing to ensure full grain weight and lustrous kernels.',
      time: '07:30',
    },
    {
      stageKn: 'ರೋಗ ರಕ್ಷಣೆ',
      stageEn: 'Blast & Borer Defense',
      das: 70,
      activityType: 'spray',
      titleKn: 'ಬೆಂಕಿ ರೋಗ (Blast) & ಕೀಟ ತಡೆ ಸಿಂಪಡಣೆ',
      titleEn: 'Blast Disease & Stem Borer Defense Spray',
      notesKn: 'ತೆನೆಗಳಲ್ಲಿ ಬೆಂಕಿ ರೋಗ ಬಾರದಂತೆ ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಣೆ ಕೈಗೊಳ್ಳಿ.',
      notesEn: 'Protective spray for blast disease and ear-head caterpillar control.',
      time: '07:00',
    },
    {
      stageKn: 'ಧಾನ್ಯ ಕಟಾವು',
      stageEn: 'Full Grain Harvest Window',
      das: 110,
      activityType: 'harvest',
      titleKn: 'ಧಾನ್ಯ ಪೂರ್ಣ ಕೊಯ್ಲು & ಒಕ್ಕಣೆ',
      titleEn: 'Grain Harvest, Threshing & Drying Window',
      notesKn: 'ತೆನೆಗಳು ಚಿನ್ನದ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕಟಾವು ಮಾಡಿ ಒಣಗಿಸಿ ದಾಸ್ತಾನು ಮಾಡಿ.',
      notesEn: 'Cut when 85% grains turn golden-brown; dry to <12% moisture before APMC dispatch.',
      time: '06:30',
    },
  ],
  Pulses: [
    {
      stageKn: 'ಮೂಲ ಪೋಷಕಾಂಶ',
      stageEn: 'Basal / Early Branching',
      das: 20,
      activityType: 'fertilizer',
      titleKn: 'ಡಿಎಪಿ (DAP) & ರೈಜೋಬಿಯಂ ಪೋಷಕಾಂಶ',
      titleEn: 'DAP & Rhizobium Micronutrient Dressing',
      notesKn: 'ಬೇರು ಗಂಟುಗಳಲ್ಲಿ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣ ಹೆಚ್ಚಿಸಲು ಡಿಎಪಿ ಗೊಬ್ಬರ ನೀಡಿ.',
      notesEn: 'Apply basal DAP to support vigorous tap-root nodules and nitrogen fixation.',
      time: '08:00',
    },
    {
      stageKn: 'ಕಳೆ ನಿರ್ವಹಣೆ',
      stageEn: 'Weed Clearance',
      das: 35,
      activityType: 'weeding',
      titleKn: 'ಎರಡನೇ ಕಳೆ ನಿರ್ಮೂಲನೆ',
      titleEn: 'Inter-row Weeding & Root Aeration',
      notesKn: 'ಕಳೆ ಕಿತ್ತು ಸಾಲುಗಳ ಮಧ್ಯೆ ಗಾಳಿಯಾಡುವಂತೆ ಮಣ್ಣು ಹದಗೊಳಿಸಿ.',
      notesEn: 'Clear weeds before canopy closure to conserve soil moisture.',
      time: '09:00',
    },
    {
      stageKn: 'ಹೂ ಬಿಡುವ ಹಂತ',
      stageEn: 'Bloom Stimulation',
      das: 55,
      activityType: 'spray',
      titleKn: 'ಹೂವಿನ ಪ್ರಚೋದಕ (Pulse Magic) ಸಿಂಪಡಣೆ',
      titleEn: 'Pulse Magic & Micronutrient Bloom Spray',
      notesKn: 'ಹೂವು ಹೆಚ್ಚಿಸಲು ಪಲ್ಸ್ ಮ್ಯಾಜಿಕ್ (10 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ.',
      notesEn: 'Foliar spray with Karnataka Pulse Magic booster for maximum pod set.',
      time: '07:30',
    },
    {
      stageKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ರಕ್ಷಣೆ',
      stageEn: 'Pod Borer Protection',
      das: 72,
      activityType: 'spray',
      titleKn: 'ಹೆಲಿಕೋವರ್ಪಾ ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ತಡೆ',
      titleEn: 'Helicoverpa Pod Borer Protective Spray',
      notesKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ತಡೆಗೆ ಸಂಜೆ ವೇಳೆ ಬೇವಿನ ಎಣ್ಣೆ ಅಥವಾ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ.',
      notesEn: 'Target early instar larvae with recommended systemic spray.',
      time: '07:00',
    },
    {
      stageKn: 'ಕಾಳು ಕಟಾವು',
      stageEn: 'Pod Harvest Window',
      das: 115,
      activityType: 'harvest',
      titleKn: 'ಕಾಳು ಕಟಾವು & ರಾಶಿ ಪೂಜೆ',
      titleEn: 'Pulse Pod Harvest & APMC Mandi Readying',
      notesKn: 'ಕಾಯಿಗಳು ಕಂದು ಬಣ್ಣಕ್ಕೆ ಬಂದಾಗ ಕೊಯ್ಲು ಮಾಡಿ ಒಕ್ಕಣೆ ನಡೆಸಿ.',
      notesEn: 'Harvest when pods are brittle-dry; bag for APMC competitive auction.',
      time: '06:30',
    },
  ],
  'Commercial & Oilseeds': [
    {
      stageKn: 'ಮೊದಲ ಮೇಲುಗೊಬ್ಬರ',
      stageEn: 'Vegetative Growth Fertilizer',
      das: 25,
      activityType: 'fertilizer',
      titleKn: 'ಸಂಕೀರ್ಣ ಗೊಬ್ಬರ (Complex 20:20:0:13)',
      titleEn: 'Complex Fertilizer 20:20:0:13 Top Dressing',
      notesKn: 'ಸಲ್ಫರ್ ಯುಕ್ತ ಸಂಕೀರ್ಣ ಗೊಬ್ಬರ ನೀಡಿ ಗಿಡದ ದಷ್ಟಪುಷ್ಟ ಬೆಳವಣಿಗೆಗೆ ಸಹಕರಿಸಿ.',
      notesEn: 'Apply sulfur-rich complex top-dressing around root rhizosphere.',
      time: '08:00',
    },
    {
      stageKn: 'ಬುಡ ಮಣ್ಣು & ಕಳೆ',
      stageEn: 'Earthing Up & Weeding',
      das: 45,
      activityType: 'weeding',
      titleKn: 'ಸಾಲುಗಳ ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸುವುದು',
      titleEn: 'Earthing Up & Weed Elimination',
      notesKn: 'ಗಿಡಗಳು ಗಾಳಿಗೆ ಬೀಳದಂತೆ ಬುಡಕ್ಕೆ ಭದ್ರವಾಗಿ ಮಣ್ಣು ಏರಿಸಿ.',
      notesEn: 'Mound soil around base to stabilize heavy stems and clear weed competition.',
      time: '08:30',
    },
    {
      stageKn: 'ಪೋಷಕಾಂಶ ವೃದ್ಧಿ',
      stageEn: 'Micronutrient & Gypsum Boost',
      das: 65,
      activityType: 'fertilizer',
      titleKn: 'ಜಿಪ್ಸಮ್ (Gypsum) / ಎಣ್ಣೆ ಅಂಶ ಹೆಚ್ಚಿಸುವ ಪೋಷಕಾಂಶ',
      titleEn: 'Gypsum Soil Dressing / Oil Content Booster',
      notesKn: 'ಎಣ್ಣೆ ಮತ್ತು ಕಾಯಿ ಗುಣಮಟ್ಟ ಹೆಚ್ಚಿಸಲು ಜಿಪ್ಸಮ್ ಅಥವಾ ಲಘು ಪೋಷಕಾಂಶ ನೀಡಿ.',
      notesEn: 'Broadcast gypsum to promote high oil synthesis and pod kernel density.',
      time: '08:00',
    },
    {
      stageKn: 'ಕೀಟ ರಕ್ಷಣೆ',
      stageEn: 'Boll / Leaf Pest Defense',
      das: 80,
      activityType: 'spray',
      titleKn: 'ಎಲೆ ಚುಕ್ಕೆ ರೋಗ & ಕೀಟ ತಡೆ ಸಿಂಪಡಣೆ',
      titleEn: 'Leaf Spot & Sucking Pest Defense Spray',
      notesKn: 'ರಸ ಹೀರುವ ಕೀಟಗಳು ಮತ್ತು ಎಲೆ ಚುಕ್ಕೆ ರೋಗಕ್ಕೆ ಸೂಕ್ತ ಸಿಂಪಡಣೆ ಕೈಗೊಳ್ಳಿ.',
      notesEn: 'Spray for sucking pests and fungal tikka leaf spots during calm hours.',
      time: '07:00',
    },
    {
      stageKn: 'ವಾಣಿಜ್ಯ ಕಟಾವು',
      stageEn: 'Commercial Harvest Window',
      das: 135,
      activityType: 'harvest',
      titleKn: 'ವಾಣಿಜ್ಯ ಫಸಲು ಕಟಾವು & ಮಾರುಕಟ್ಟೆ ರವಾನೆ',
      titleEn: 'Commercial Harvest & Mandi Dispatch',
      notesKn: 'ಪೂರ್ಣ ಪಕ್ವವಾದ ಫಸಲನ್ನು ಕೊಯ್ಲು ಮಾಡಿ ತೇವಾಂಶ ನಿಯಂತ್ರಣದಲ್ಲಿಟ್ಟು ಮಾರಾಟ ಮಾಡಿ.',
      notesEn: 'Reap harvest; test moisture content and load for Mandi trading.',
      time: '06:30',
    },
  ],
};

// Fallback template defaults
const ACTIVITY_TEMPLATES: Record<
  ActivityType,
  {
    icon: string;
    labelKn: string;
    labelEn: string;
    defaultDaysFromNow: number;
    defaultNotesKn: string;
    defaultNotesEn: string;
    defaultTime: string;
  }
> = {
  fertilizer: {
    icon: '🌱',
    labelKn: 'ರಸಗೊಬ್ಬರ ಹಾಕುವಿಕೆ (Fertilizer)',
    labelEn: 'Fertilizer Application',
    defaultDaysFromNow: 14,
    defaultNotesKn: '19:19:19 ಅಥವಾ ಯೂರಿಯಾ ಗೊಬ್ಬರವನ್ನು ಗಿಡದ ಬುಡಕ್ಕೆ ನೀರು ಹಾಯಿಸುವ ಮುನ್ನ ಹಾಕಿ.',
    defaultNotesEn: 'Apply balanced NPK / micronutrient dose around base before scheduled watering.',
    defaultTime: '08:00',
  },
  spray: {
    icon: '💧',
    labelKn: 'ಕ್ರಿಮಿನಾಶಕ / ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆ',
    labelEn: 'Pest / Fungicide Spray',
    defaultDaysFromNow: 7,
    defaultNotesKn: 'ಬೆಳಗಿನ ಜಾವ ಅಥವಾ ಸಂಜೆ ಗಾಳಿ ಕಡಿಮೆಯಿದ್ದಾಗ ಸಿಂಪಡಿಸಿ. ಮುಖಗವಸು ಧರಿಸಿ.',
    defaultNotesEn: 'Spray systemic pesticide or neem oil during early morning or calm evening hours.',
    defaultTime: '07:30',
  },
  harvest: {
    icon: '🌾',
    labelKn: 'ಬೆಳೆ ಕಟಾವು (Harvest Date)',
    labelEn: 'Harvest Date',
    defaultDaysFromNow: 45,
    defaultNotesKn: 'ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆ ಮತ್ತು ಹವಾಮಾನ ಗಮನಿಸಿ ಸರಿಯಾದ ಬಲಿತ ಹಂತದಲ್ಲಿ ಕೊಯ್ಲು ಮಾಡಿ.',
    defaultNotesEn: 'Execute peak harvest window; organize grading boxes and transportation to APMC.',
    defaultTime: '06:30',
  },
  irrigation: {
    icon: '🚰',
    labelKn: 'ನೀರಾವರಿ ಪರಿಶೀಲನೆ (Irrigation)',
    labelEn: 'Irrigation & Moisture Check',
    defaultDaysFromNow: 3,
    defaultNotesKn: 'ಹನಿ ನೀರಾವರಿ ಫಿಲ್ಟರ್ ಶುದ್ಧೀಕರಿಸಿ ಹಾಗೂ ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ.',
    defaultNotesEn: 'Check drip emitters, flush line filters and verify soil moisture tension.',
    defaultTime: '06:00',
  },
  weeding: {
    icon: '🌿',
    labelKn: 'ಕಳೆ ಕೀಳುವುದು (Weeding)',
    labelEn: 'Weeding & Earthing-up',
    defaultDaysFromNow: 21,
    defaultNotesKn: 'ಕಳೆ ತೆಗೆದು ಗಿಡದ ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸಿ, ತೇವಾಂಶ ಉಳಿಸಲು ಹಸಿರು ಹೊದಿಕೆ ಮಾಡಿ.',
    defaultNotesEn: 'Clear weeds between rows and mound soil around base for root stability.',
    defaultTime: '09:00',
  },
  custom: {
    icon: '📝',
    labelKn: 'ಇತರೆ ಕೃಷಿ ಕೆಲಸ (Custom Activity)',
    labelEn: 'Custom Farm Activity',
    defaultDaysFromNow: 5,
    defaultNotesKn: 'ನಿಮ್ಮ ಹೊಲದ ನಿರ್ದಿಷ್ಟ ಕೃಷಿ ನಿರ್ವಹಣೆ ಕೆಲಸ.',
    defaultNotesEn: 'Specific field maintenance or soil testing activity.',
    defaultTime: '08:00',
  },
};

export const CropCalendarReminders: React.FC<CropCalendarRemindersProps> = ({
  selectedCrop,
  selectedDistrict,
  onSpeakText,
}) => {
  const { language } = useLanguage();

  // Load saved reminders from localStorage
  const [reminders, setReminders] = useState<FarmReminderItem[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Load planting dates mapping { [cropId]: 'YYYY-MM-DD' }
  const [plantingDates, setPlantingDates] = useState<Record<string, string>>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(PLANTING_DATE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      }
    } catch {
      // fallback
    }
    // Default initial planting date: 20 days ago
    const d = new Date();
    d.setDate(d.getDate() - 20);
    return { [selectedCrop.id]: d.toISOString().split('T')[0] };
  });

  // Active planting date for current crop
  const currentPlantingDate =
    plantingDates[selectedCrop.id] ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() - 20);
      return d.toISOString().split('T')[0];
    })();

  // Calculate current crop age in days from planting date
  const computeCropAgeDays = (dateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const planted = new Date(dateStr);
    planted.setHours(0, 0, 0, 0);
    const diffTime = today.getTime() - planted.getTime();
    return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  };

  const [cropAgeDays, setCropAgeDays] = useState<number>(() =>
    computeCropAgeDays(currentPlantingDate)
  );

  // When selectedCrop changes, sync crop age
  useEffect(() => {
    const dateStr =
      plantingDates[selectedCrop.id] ||
      (() => {
        const d = new Date();
        d.setDate(d.getDate() - 20);
        return d.toISOString().split('T')[0];
      })();
    setCropAgeDays(computeCropAgeDays(dateStr));
  }, [selectedCrop.id]);

  // Handle planting date picker change -> updates crop age days
  const handlePlantingDateChange = (newDateStr: string) => {
    const updatedDates = { ...plantingDates, [selectedCrop.id]: newDateStr };
    setPlantingDates(updatedDates);
    setCropAgeDays(computeCropAgeDays(newDateStr));
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(PLANTING_DATE_STORAGE_KEY, JSON.stringify(updatedDates));
      }
    } catch {
      // storage error
    }
  };

  // Handle crop age days slider change -> updates planting date
  const handleCropAgeSliderChange = (newAge: number) => {
    setCropAgeDays(newAge);
    const today = new Date();
    today.setDate(today.getDate() - newAge);
    const newDateStr = today.toISOString().split('T')[0];
    const updatedDates = { ...plantingDates, [selectedCrop.id]: newDateStr };
    setPlantingDates(updatedDates);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(PLANTING_DATE_STORAGE_KEY, JSON.stringify(updatedDates));
      }
    } catch {
      // storage error
    }
  };

  const [filterMode, setFilterMode] = useState<'current' | 'all'>('current');
  const [isAdding, setIsAdding] = useState(false);
  const [batchGeneratedCount, setBatchGeneratedCount] = useState<number | null>(null);

  // Form states for new reminder
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>('fertilizer');
  const [customTitle, setCustomTitle] = useState('');
  const [reminderDate, setReminderDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderNotes, setReminderNotes] = useState('');

  // Persist reminders to localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
      }
    } catch {
      // storage error
    }
  }, [reminders]);

  // Agronomic milestones for currently selected crop group
  const cropGroupMilestones =
    AGRONOMIC_CYCLES[selectedCrop.group] || AGRONOMIC_CYCLES.Vegetables;

  // Determine current phenological growth stage based on crop age
  const getCurrentPhenologicalStage = () => {
    if (cropAgeDays <= 12) {
      return {
        kn: 'ಮೊಳಕೆ & ಸಸಿ ಹಂತ (Seedling / Germination)',
        en: 'Seedling & Germination Stage',
        color: 'text-amber-800 bg-amber-50 border-amber-200',
        nextMilestone: cropGroupMilestones[0],
      };
    }
    if (cropAgeDays <= 35) {
      return {
        kn: 'ಕವಲೊಡೆಯುವಿಕೆ & ಶೀಘ್ರ ಬೆಳವಣಿಗೆ (Vegetative Stage)',
        en: 'Active Vegetative & Tillering Stage',
        color: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        nextMilestone: cropGroupMilestones.find((m) => m.das > cropAgeDays) || cropGroupMilestones[1],
      };
    }
    if (cropAgeDays <= 65) {
      return {
        kn: 'ಹೂವು & ಕಾಯಿ ಕಟ್ಟುವ ಹಂತ (Flowering & Fruit Set)',
        en: 'Flowering & Fruit/Pod Formation Stage',
        color: 'text-sky-800 bg-sky-50 border-sky-200',
        nextMilestone: cropGroupMilestones.find((m) => m.das > cropAgeDays) || cropGroupMilestones[2],
      };
    }
    return {
      kn: 'ಫಸಲು ಬಲಿಯುವಿಕೆ & ಕೊಯ್ಲು ಹಂತ (Maturation & Harvest)',
      en: 'Maturation & Peak Harvest Stage',
      color: 'text-purple-800 bg-purple-50 border-purple-200',
      nextMilestone: cropGroupMilestones[cropGroupMilestones.length - 1],
    };
  };

  const currentStage = getCurrentPhenologicalStage();

  // Suggest task date based on crop age and milestone
  const calculateSuggestedDate = (targetDas: number): string => {
    const planted = new Date(currentPlantingDate);
    planted.setDate(planted.getDate() + targetDas);
    return planted.toISOString().split('T')[0];
  };

  // When activity template is clicked, calculate sensible target date from planting date
  const handleSelectActivityTemplate = (type: ActivityType) => {
    setSelectedActivity(type);
    const tmpl = ACTIVITY_TEMPLATES[type];

    // Find milestone matching this activity type that is in the future
    const matchingMilestone = cropGroupMilestones.find(
      (m) => m.activityType === type && m.das >= cropAgeDays
    ) || cropGroupMilestones.find((m) => m.activityType === type);

    if (matchingMilestone) {
      const suggestedDate = calculateSuggestedDate(matchingMilestone.das);
      setReminderDate(suggestedDate);
      setReminderTime(matchingMilestone.time);
      setReminderNotes(language === 'kn' ? matchingMilestone.notesKn : matchingMilestone.notesEn);
    } else {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + tmpl.defaultDaysFromNow);
      setReminderDate(targetDate.toISOString().split('T')[0]);
      setReminderTime(tmpl.defaultTime);
      setReminderNotes(language === 'kn' ? tmpl.defaultNotesKn : tmpl.defaultNotesEn);
    }
  };

  // ONE-TAP FULL CROP CYCLE GENERATOR
  // Generates all upcoming milestones from the current crop age forward
  const handleGenerateFullCropCycle = () => {
    const upcomingMilestones = cropGroupMilestones.filter((m) => m.das >= cropAgeDays);
    const milestonesToSchedule =
      upcomingMilestones.length > 0 ? upcomingMilestones : cropGroupMilestones;

    const newItems: FarmReminderItem[] = milestonesToSchedule.map((m, idx) => {
      const dateStr = calculateSuggestedDate(m.das);
      return {
        id: `auto_${selectedCrop.id}_${m.das}_${Date.now()}_${idx}`,
        cropId: selectedCrop.id,
        cropGlyph: selectedCrop.glyph,
        cropNameKn: selectedCrop.kn,
        cropNameEn: selectedCrop.en,
        activityType: m.activityType,
        titleKn: `${selectedCrop.kn} (${m.das} ದಿನ): ${m.titleKn}`,
        titleEn: `${selectedCrop.en} (${m.das} DAS): ${m.titleEn}`,
        date: dateStr,
        time: m.time,
        notesKn: m.notesKn,
        notesEn: m.notesEn,
        districtId: selectedDistrict.id,
        completed: false,
        createdAt: Date.now(),
        stageName: language === 'kn' ? m.stageKn : m.stageEn,
      };
    });

    // Remove duplicates for same crop & date, then merge
    setReminders((prev) => {
      const filteredPrev = prev.filter((item) => item.cropId !== selectedCrop.id);
      return [...newItems, ...filteredPrev];
    });

    setBatchGeneratedCount(newItems.length);
    setTimeout(() => setBatchGeneratedCount(null), 4000);

    if (onSpeakText) {
      const speech =
        language === 'kn'
          ? `ಅಣ್ಣಾವ್ರೇ, ${selectedCrop.kn} ಬೆಳೆಗೆ ಬಿತ್ತನೆಯಾದ ${cropAgeDays} ದಿನಗಳ ನಂತರದ ${newItems.length} ಪ್ರಮುಖ ಕೃಷಿ ನಿರ್ವಹಣಾ ಕಾರ್ಯಗಳನ್ನು ದಿನದರ್ಶಿಕೆಗೆ ಯಶಸ್ವಿಯಾಗಿ ನಿಗದಿಪಡಿಸಲಾಗಿದೆ.`
          : `Annavre, ${newItems.length} automated growth cycle milestones have been scheduled for ${selectedCrop.en} from Day ${cropAgeDays}.`;
      onSpeakText(speech, language);
    }
  };

  // Add individual manual reminder
  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const tmpl = ACTIVITY_TEMPLATES[selectedActivity];

    const titleKn =
      selectedActivity === 'custom' && customTitle.trim()
        ? customTitle.trim()
        : `${selectedCrop.kn} - ${tmpl.labelKn.split('(')[0].trim()}`;

    const titleEn =
      selectedActivity === 'custom' && customTitle.trim()
        ? customTitle.trim()
        : `${selectedCrop.en} - ${tmpl.labelEn}`;

    const newReminder: FarmReminderItem = {
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      cropId: selectedCrop.id,
      cropGlyph: selectedCrop.glyph,
      cropNameKn: selectedCrop.kn,
      cropNameEn: selectedCrop.en,
      activityType: selectedActivity,
      titleKn,
      titleEn,
      date: reminderDate,
      time: reminderTime,
      notesKn: language === 'kn' ? (reminderNotes.trim() || tmpl.defaultNotesKn) : tmpl.defaultNotesKn,
      notesEn: language === 'en' ? (reminderNotes.trim() || tmpl.defaultNotesEn) : tmpl.defaultNotesEn,
      districtId: selectedDistrict.id,
      completed: false,
      createdAt: Date.now(),
    };

    setReminders((prev) => [newReminder, ...prev]);
    setIsAdding(false);
    setCustomTitle('');

    if (onSpeakText) {
      const speech =
        language === 'kn'
          ? `ಅಣ್ಣಾವ್ರೇ, ${selectedCrop.kn} ಬೆಳೆಗೆ "${titleKn}" ನೆನಪೋಲೆಯನ್ನು ${reminderDate} ದಿನಾಂಕಕ್ಕೆ ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.`
          : `Annavre, reminder for ${titleEn} has been scheduled for ${reminderDate}.`;
      onSpeakText(speech, language);
    }
  };

  const handleToggleComplete = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  // Google Calendar URL generator
  const getGoogleCalendarUrl = (item: FarmReminderItem) => {
    const title = language === 'kn' ? item.titleKn : item.titleEn;
    const notes = language === 'kn' ? (item.notesKn || '') : (item.notesEn || '');
    const location = `${selectedDistrict.kn} (${selectedDistrict.en}) APMC District, Karnataka`;

    const timeParts = (item.time || '08:00').split(':');
    const startHour = timeParts[0].padStart(2, '0');
    const startMin = timeParts[1].padStart(2, '0');
    const cleanDate = item.date.replace(/-/g, '');

    const startDateTime = `${cleanDate}T${startHour}${startMin}00`;
    const endHourNum = (parseInt(startHour, 10) + 1) % 24;
    const endHour = String(endHourNum).padStart(2, '0');
    const endDateTime = `${cleanDate}T${endHour}${startMin}00`;

    const details = `${notes}\n\n[ರೈತ ಸಹಾಯಕ ಕರ್ನಾಟಕ - Raitha Sahayaka Farm Management Assistant]\nಬೆಳೆ: ${item.cropGlyph} ${item.cropNameKn} (${item.cropNameEn})\nಬಿತ್ತನೆ ದಿನಾಂಕ: ${currentPlantingDate}\nಜಿಲ್ಲೆ: ${location}`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `🌾 ${title}`,
      dates: `${startDateTime}/${endDateTime}`,
      details,
      location,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  // Universal RFC 5545 .ics calendar file generator (single or batch)
  const handleDownloadICS = (items: FarmReminderItem[], batchTitle?: string) => {
    if (items.length === 0) return;
    const location = `${selectedDistrict.kn} (${selectedDistrict.en}) APMC District, Karnataka`;
    const nowIso = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const eventsBlock = items.map((item) => {
      const title = language === 'kn' ? item.titleKn : item.titleEn;
      const notes = language === 'kn' ? (item.notesKn || '') : (item.notesEn || '');
      const timeParts = (item.time || '08:00').split(':');
      const startHour = timeParts[0].padStart(2, '0');
      const startMin = timeParts[1].padStart(2, '0');
      const cleanDate = item.date.replace(/-/g, '');
      const startDateTime = `${cleanDate}T${startHour}${startMin}00`;
      const endHourNum = (parseInt(startHour, 10) + 1) % 24;
      const endHour = String(endHourNum).padStart(2, '0');
      const endDateTime = `${cleanDate}T${endHour}${startMin}00`;

      return [
        'BEGIN:VEVENT',
        `UID:raitha-${item.id}@raithasahayaka.karnataka.gov.in`,
        `DTSTAMP:${nowIso}`,
        `DTSTART:${startDateTime}`,
        `DTEND:${endDateTime}`,
        `SUMMARY:🌾 ${title}`,
        `DESCRIPTION:${notes.replace(/\n/g, '\\n')} - Raitha Sahayaka Karnataka`,
        `LOCATION:${location}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'TRIGGER:-PT12H',
        'ACTION:DISPLAY',
        `DESCRIPTION:Reminder: ${title}`,
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n');
    }).join('\r\n');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Raitha Sahayaka//Karnataka Farmer Calendar//KN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      eventsBlock,
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = batchTitle
      ? `${batchTitle}.ics`
      : `raitha-${items[0].cropId}-${items[0].date}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter and sort items chronologically
  const filteredReminders = reminders
    .filter((item) => (filterMode === 'current' ? item.cropId === selectedCrop.id : true))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.date.localeCompare(b.date);
    });

  // Calculate day difference label
  const getDueBadge = (dateStr: string, completed: boolean) => {
    if (completed) {
      return {
        labelKn: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        labelEn: 'Completed',
        color: 'text-slate-500 bg-slate-100 border-slate-200',
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        labelKn: `${Math.abs(diffDays)} ದಿನ ಹಿಂದೆ`,
        labelEn: `${Math.abs(diffDays)}d overdue`,
        color: 'text-rose-700 bg-rose-50 border-rose-200 font-bold',
      };
    }
    if (diffDays === 0) {
      return {
        labelKn: 'ಇಂದು (Today)',
        labelEn: 'Today',
        color: 'text-amber-800 bg-amber-100 border-amber-300 font-bold animate-pulse',
      };
    }
    if (diffDays === 1) {
      return {
        labelKn: 'ನಾಳೆ (Tomorrow)',
        labelEn: 'Tomorrow',
        color: 'text-emerald-800 bg-emerald-100 border-emerald-300 font-bold',
      };
    }
    return {
      labelKn: `ಇನ್ನೂ ${diffDays} ದಿನಗಳಲ್ಲಿ`,
      labelEn: `In ${diffDays} days`,
      color: 'text-slate-700 bg-slate-100 border-slate-200',
    };
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Header with Title and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-900 text-amber-300 flex items-center justify-center font-bold text-lg shadow-sm shrink-0 mt-0.5">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <span>{selectedCrop.glyph} {language === 'kn' ? selectedCrop.kn : selectedCrop.en}</span>
              <span className="text-slate-300">·</span>
              <span>{language === 'kn' ? 'ಕೃಷಿ ಚಟುವಟಿಕೆಗಳ ದಿನದರ್ಶಿಕೆ' : 'Farming Activity Calendar'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              {language === 'kn' ? 'ಕೃಷಿ ಚಟುವಟಿಕೆ ದಿನದರ್ಶಿಕೆ & ನೆನಪೋಲೆಗಳು' : 'Farming Activity Calendar'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {language === 'kn'
                ? 'ಬೆಳೆಯ ವಯಸ್ಸು ಮತ್ತು ಬಿತ್ತನೆ ದಿನಾಂಕದ ಆಧಾರದ ಮೇಲೆ ರಸಗೊಬ್ಬರ, ಸಿಂಪಡಣೆ ಮತ್ತು ಕೊಯ್ಲು ಕಾರ್ಯಗಳ ಸ್ವಯಂಚಾಲಿತ ವೇಳಾಪಟ್ಟಿ.'
                : 'Automated maintenance cycles suggested from planting date and crop age with Google Calendar & iCal export.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Filter Mode Toggle */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold text-slate-600">
            <button
              onClick={() => setFilterMode('current')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filterMode === 'current' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              {language === 'kn' ? `${selectedCrop.kn} ಮಾತ್ರ` : 'Current Crop'}
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filterMode === 'all' ? 'bg-white text-emerald-900 font-bold shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              {language === 'kn' ? `ಎಲ್ಲಾ (${reminders.length})` : `All (${reminders.length})`}
            </button>
          </div>

          {/* Add Reminder CTA Button */}
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            <span>{language === 'kn' ? 'ಹೊಸ ನೆನಪೋಲೆ' : 'Add Reminder'}</span>
          </button>
        </div>
      </div>

      {/* DUAL INPUT CONTROL: Planting Date & Crop Age (DAS) Synchronized Dashboard */}
      <div className="bg-gradient-to-r from-emerald-50/80 via-slate-50 to-emerald-50/80 rounded-2xl p-4 sm:p-5 border border-emerald-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-emerald-200/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center font-bold text-sm shrink-0">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-900 tracking-wider block">
                {language === 'kn' ? 'ಬೆಳೆ ಹಂತ & ಬಿತ್ತನೆ ನಿರ್ವಹಣೆ' : 'Crop Stage & Planting Date Synchronizer'}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                {selectedCrop.glyph} {language === 'kn' ? selectedCrop.kn : selectedCrop.en} ({selectedCrop.group})
              </span>
            </div>
          </div>

          {/* Current Growth Stage Tag */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 font-medium">
              {language === 'kn' ? 'ಪ್ರಸ್ತುತ ಹಂತ:' : 'Current Growth Phase:'}
            </span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${currentStage.color}`}>
              {language === 'kn' ? currentStage.kn : currentStage.en}
            </span>
          </div>
        </div>

        {/* Dual Input Controls: Date Picker + Days Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* 1. Planting Date Picker (4 cols) */}
          <div className="lg:col-span-4 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              📅 {language === 'kn' ? 'ಬಿತ್ತನೆ / ನಾಟಿ ದಿನಾಂಕ (Planting Date)' : 'Planting / Sowing Date'}
            </label>
            <input
              type="date"
              value={currentPlantingDate}
              onChange={(e) => handlePlantingDateChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
            <span className="text-[10px] text-slate-400 block mt-1">
              {language === 'kn' ? 'ದಿನಾಂಕ ಬದಲಿಸಿದರೆ ವಯಸ್ಸು ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತದೆ' : 'Changing date auto-updates crop age'}
            </span>
          </div>

          {/* 2. Crop Age Slider & Quick Increment Buttons (5 cols) */}
          <div className="lg:col-span-5 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-600">
                ⏳ {language === 'kn' ? 'ಬೆಳೆಯ ವಯಸ್ಸು (Crop Age / DAS)' : 'Crop Age (Days After Sowing)'}
              </label>
              <span className="text-xs font-mono font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md">
                {cropAgeDays} {language === 'kn' ? 'ದಿನಗಳು' : 'Days'}
              </span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="0"
              max="150"
              value={cropAgeDays}
              onChange={(e) => handleCropAgeSliderChange(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />

            {/* Quick buttons */}
            <div className="flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleCropAgeSliderChange(Math.max(0, cropAgeDays - 5))}
                  className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  -5d
                </button>
                <button
                  onClick={() => handleCropAgeSliderChange(cropAgeDays + 5)}
                  className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  +5d
                </button>
              </div>

              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <span>0d (Sown)</span>
                <span>·</span>
                <span>40d (Bloom)</span>
                <span>·</span>
                <span>80d+ (Harvest)</span>
              </div>
            </div>
          </div>

          {/* 3. One-Tap Automated Full-Cycle Generator Action (3 cols) */}
          <div className="lg:col-span-3 flex flex-col justify-center">
            <button
              onClick={handleGenerateFullCropCycle}
              className="w-full py-3 px-3.5 bg-gradient-to-r from-emerald-800 to-green-900 hover:from-emerald-700 hover:to-green-800 active:scale-95 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer border border-emerald-600/30"
              title="Automatically generate and schedule remaining crop cycle milestones based on crop age"
            >
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="text-left">
                <span className="block leading-tight">
                  {language === 'kn' ? 'ಸಂಪೂರ್ಣ ಚಕ್ರ ವೇಳಾಪಟ್ಟಿ' : 'Auto-Generate Cycle'}
                </span>
                <span className="text-[10px] font-normal text-emerald-200 block">
                  {language === 'kn' ? 'ಉಳಿದ ಎಲ್ಲಾ ಮೈಲಿಗಲ್ಲುಗಳು' : 'All remaining stages'}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Feedback Alert on Batch Generation */}
        {batchGeneratedCount !== null && (
          <div className="bg-emerald-900 text-amber-300 p-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 shadow-xs animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-amber-400" />
              <span>
                {language === 'kn'
                  ? `ಅದ್ಭುತ! ${selectedCrop.kn} ಬೆಳೆಗೆ ${batchGeneratedCount} ಕೃಷಿ ನಿರ್ವಹಣಾ ಕಾರ್ಯಗಳನ್ನು ದಿನದರ್ಶಿಕೆಗೆ ಸೇರಿಸಲಾಗಿದೆ.`
                  : `Success! ${batchGeneratedCount} full-cycle milestones have been scheduled for ${selectedCrop.en}.`}
              </span>
            </div>
            <button
              onClick={() => handleDownloadICS(filteredReminders, `raitha-${selectedCrop.id}-full-cycle`)}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>{language === 'kn' ? 'ಎಲ್ಲಾ .ics ರಫ್ತು' : 'Export All (.ics)'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick 1-Tap Template Chips (Dates now dynamically suggested by planting date & crop age) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 block">
            {language === 'kn'
              ? 'ತ್ವರಿತ ಚಟುವಟಿಕೆ ಟೆಂಪ್ಲೇಟ್‌ಗಳು (ಬೆಳೆ ವಯಸ್ಸಿಗೆ ತಕ್ಕಂತೆ ಸ್ವಯಂ ದಿನಾಂಕ):'
              : 'One-Tap Quick Reminders (Auto-computed from Crop Age):'}
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            Planting: {currentPlantingDate} (+{cropAgeDays}d)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {(Object.keys(ACTIVITY_TEMPLATES) as ActivityType[]).map((type) => {
            const tmpl = ACTIVITY_TEMPLATES[type];
            const matchingMilestone = cropGroupMilestones.find(
              (m) => m.activityType === type && m.das >= cropAgeDays
            ) || cropGroupMilestones.find((m) => m.activityType === type);

            const suggestedTargetDate = matchingMilestone
              ? calculateSuggestedDate(matchingMilestone.das)
              : null;

            return (
              <button
                key={type}
                onClick={() => {
                  handleSelectActivityTemplate(type);
                  setIsAdding(true);
                }}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-left transition-all active:scale-95 cursor-pointer group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-base mb-1">
                  <span>{tmpl.icon}</span>
                  {matchingMilestone ? (
                    <span className="text-[9px] font-mono font-bold text-emerald-800 bg-emerald-100/90 px-1 py-0.2 rounded">
                      {matchingMilestone.das} DAS
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono font-semibold text-slate-600 bg-slate-100 px-1 rounded">
                      +{tmpl.defaultDaysFromNow}d
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-900 line-clamp-1 block">
                    {language === 'kn' ? tmpl.labelKn.split('(')[0] : tmpl.labelEn}
                  </span>
                  {suggestedTargetDate && (
                    <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                      📅 {suggestedTargetDate}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Form to Add / Edit Reminder */}
      {isAdding && (
        <form
          onSubmit={handleCreateReminder}
          className="bg-slate-50 border-2 border-emerald-700/30 rounded-2xl p-4 sm:p-6 space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
              <span>{ACTIVITY_TEMPLATES[selectedActivity].icon}</span>
              <span>
                {language === 'kn'
                  ? `${selectedCrop.kn} ಬೆಳೆಗೆ ಹೊಸ ನೆನಪೋಲೆ ನಿಗದಿ`
                  : `Schedule Reminder for ${selectedCrop.en}`}
              </span>
            </h4>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              ✕ {language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Cancel'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {/* Activity Type Selection */}
            <div>
              <label className="block text-slate-600 font-bold mb-1">
                {language === 'kn' ? 'ಚಟುವಟಿಕೆ ಪ್ರಕಾರ / Activity' : 'Activity Type'}
              </label>
              <select
                value={selectedActivity}
                onChange={(e) => handleSelectActivityTemplate(e.target.value as ActivityType)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {(Object.keys(ACTIVITY_TEMPLATES) as ActivityType[]).map((type) => (
                  <option key={type} value={type}>
                    {ACTIVITY_TEMPLATES[type].icon} {language === 'kn' ? ACTIVITY_TEMPLATES[type].labelKn : ACTIVITY_TEMPLATES[type].labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Date */}
            <div>
              <label className="block text-slate-600 font-bold mb-1">
                {language === 'kn' ? 'ದಿನಾಂಕ / Target Date' : 'Target Date'}
              </label>
              <input
                type="date"
                required
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            {/* Time of Day */}
            <div>
              <label className="block text-slate-600 font-bold mb-1">
                {language === 'kn' ? 'ಸಮಯ / Preferred Time' : 'Time of Day'}
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Custom title if custom is chosen */}
          {selectedActivity === 'custom' && (
            <div>
              <label className="block text-xs text-slate-600 font-bold mb-1">
                {language === 'kn' ? 'ಚಟುವಟಿಕೆ ವಿವರ / Custom Activity Name' : 'Custom Activity Title'}
              </label>
              <input
                type="text"
                placeholder={language === 'kn' ? 'ಉದಾ: ಬೋರೆವೆಲ್ ಪಂಪ್ ಸರ್ವಿಸ್ ಅಥವಾ ಮಣ್ಣಿನ ಮಾದರಿ ಪರೀಕ್ಷೆ' : 'e.g., Soil fertility test or drip emitter flush'}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          )}

          {/* Notes and instructions */}
          <div>
            <label className="block text-xs text-slate-600 font-bold mb-1">
              {language === 'kn' ? 'ವಿವರಣೆ & ಪ್ರಮಾಣ ಸಲಹೆ / Notes & Dosage' : 'Notes & Application Advice'}
            </label>
            <textarea
              rows={2}
              value={reminderNotes}
              onChange={(e) => setReminderNotes(e.target.value)}
              placeholder={language === 'kn' ? 'ಗೊಬ್ಬರದ ಪ್ರಮಾಣ, ಸಿಂಪಡಣೆ ಔಷಧದ ಹೆಸರು ಅಥವಾ ಕೂಲಿಯಾಳುಗಳ ಮಾಹಿತಿ...' : 'Dosage per acre, chemical brand name, or farmhand arrangements...'}
              className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden resize-none"
            />
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {language === 'kn' ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-white shadow-sm active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>{language === 'kn' ? 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ' : 'Save Reminder'}</span>
            </button>
          </div>
        </form>
      )}

      {/* List of Scheduled Reminders */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto text-xl">
              🌱
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                {language === 'kn'
                  ? `${selectedCrop.kn} ಬೆಳೆಗೆ ಯಾವುದೇ ನೆನಪೋಲೆಗಳು ನಿಗದಿಯಾಗಿಲ್ಲ`
                  : `No reminders scheduled for ${selectedCrop.en}`}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                {language === 'kn'
                  ? 'ಮೇಲಿನ "ಸಂಪೂರ್ಣ ಚಕ್ರ ವೇಳಾಪಟ್ಟಿ" ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಬೆಳೆಯ ವಯಸ್ಸಿಗೆ ತಕ್ಕಂತೆ ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ನಿಗದಿಪಡಿಸಿ.'
                  : 'Tap "Auto-Generate Cycle" above to automatically schedule all milestones from your crop age forward.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                onClick={handleGenerateFullCropCycle}
                className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'kn' ? 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಚಕ್ರ ವೇಳಾಪಟ್ಟಿ ನಿಗದಿ' : 'Auto-Generate Full Crop Cycle'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                {language === 'kn'
                  ? `${filteredReminders.length} ನಿಗದಿತ ಕಾರ್ಯಗಳು (ದಿನಾಂಕವಾರು)`
                  : `${filteredReminders.length} Scheduled Activities (Chronological)`}
              </span>
              <button
                onClick={() => handleDownloadICS(filteredReminders, `raitha-${selectedCrop.id}-all-reminders`)}
                className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                title="Download all listed reminders as a single .ics calendar file"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                <span>{language === 'kn' ? 'ಎಲ್ಲವನ್ನೂ ಡೌನ್‌ಲೋಡ್ (.ics)' : 'Download All (.ics)'}</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {filteredReminders.map((item) => {
                const due = getDueBadge(item.date, item.completed);
                const tmpl = ACTIVITY_TEMPLATES[item.activityType] || ACTIVITY_TEMPLATES.custom;

                return (
                  <div
                    key={item.id}
                    className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      item.completed ? 'bg-slate-50/70 opacity-75' : 'bg-white hover:bg-emerald-50/30'
                    }`}
                  >
                    {/* Left Slot: Checkbox + Crop Glyph + Title & Details */}
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleToggleComplete(item.id)}
                        className="mt-1 text-slate-400 hover:text-emerald-700 transition-colors cursor-pointer shrink-0"
                        title={item.completed ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base">{tmpl.icon}</span>
                          <h4
                            className={`text-sm font-bold ${
                              item.completed ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {language === 'kn' ? item.titleKn : item.titleEn}
                          </h4>

                          {/* Due status badge */}
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${due.color}`}>
                            {language === 'kn' ? due.labelKn : due.labelEn}
                          </span>

                          {item.stageName && (
                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100/70 text-emerald-900 font-semibold">
                              {item.stageName}
                            </span>
                          )}

                          {filterMode === 'all' && (
                            <span className="text-[11px] font-semibold text-slate-600">
                              ({item.cropGlyph} {language === 'kn' ? item.cropNameKn : item.cropNameEn})
                            </span>
                          )}
                        </div>

                        {/* Clean Unboxed Metadata Line */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1 font-semibold text-slate-700">
                            <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{item.date}</span>
                          </span>
                          {item.time && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="flex items-center gap-1 font-mono">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{item.time}</span>
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="text-[11px] text-slate-500">
                            {selectedDistrict.kn} ({selectedDistrict.en})
                          </span>
                        </div>

                        {/* Notes / Advice */}
                        {(item.notesKn || item.notesEn) && (
                          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                            {language === 'kn' ? item.notesKn : item.notesEn}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right Slot: Calendar Export Triggers & Delete */}
                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      {/* Google Calendar Link */}
                      <a
                        href={getGoogleCalendarUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-900 text-slate-700 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors border border-slate-200 cursor-pointer"
                        title="Add to Google Calendar"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Google Cal</span>
                      </a>

                      {/* iCal .ics Download */}
                      <button
                        onClick={() => handleDownloadICS([item])}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-900 text-slate-700 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors border border-slate-200 cursor-pointer"
                        title="Download .ics file for Apple or Android Calendar"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-700" />
                        <span>iCal (.ics)</span>
                      </button>

                      {/* Voice Read Reminder */}
                      {onSpeakText && (
                        <button
                          onClick={() => {
                            const speech =
                              language === 'kn'
                                ? `${item.titleKn}. ನಿಗದಿತ ದಿನಾಂಕ: ${item.date}. ವಿವರ: ${item.notesKn || ''}`
                                : `${item.titleEn} scheduled for ${item.date}. ${item.notesEn || ''}`;
                            onSpeakText(speech, language);
                          }}
                          className="p-1.5 text-slate-400 hover:text-emerald-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Listen to reminder"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}

                      {/* Delete button */}
                      <button
                        onClick={() => handleDeleteReminder(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
