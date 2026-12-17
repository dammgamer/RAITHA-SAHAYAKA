import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Crop, District } from '../data/raithaData';
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Sprout,
  Droplet,
  Sparkles,
  Sun,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Volume2
} from 'lucide-react';

export interface CropTimelinePhase {
  id: string;
  dasStart: number;
  dasEnd: number;
  nameKn: string;
  nameEn: string;
  category: 'sowing' | 'vegetative' | 'irrigation' | 'flower' | 'protection' | 'harvest';
  icon: string;
  badgeKn: string;
  badgeEn: string;
  waterDemand: 'Low' | 'Moderate' | 'Peak' | 'Tapering';
  waterDemandKn: 'ಕಡಿಮೆ' | 'ಮಧ್ಯಮ' | 'ಗರಿಷ್ಠ (Peak)' | 'ಕಡಿಮೆಗೊಳಿಸಿ';
  keyActionKn: string;
  keyActionEn: string;
  fertilizerKn?: string;
  fertilizerEn?: string;
  sprayKn?: string;
  sprayEn?: string;
}

interface CropSeasonTimelineProps {
  selectedCrop: Crop;
  selectedDistrict: District;
  onSpeakText?: (text: string, lang?: string) => void;
}

const PLANTING_DATE_STORAGE_KEY = 'raitha_farm_crop_planting_dates_v1';

// Comprehensive agronomic season lifecycle phases by crop category
const CROP_SEASON_PHASES: Record<string, CropTimelinePhase[]> = {
  Vegetables: [
    {
      id: 'veg_germination',
      dasStart: 0,
      dasEnd: 20,
      nameKn: 'ಮೊಳೆಕೆ & ಸಸಿ ನಾಟಿ ಹಂತ',
      nameEn: 'Germination & Nursery Establishment',
      category: 'sowing',
      icon: '🌱',
      badgeKn: 'ಆರಂಭಿಕ ಹಂತ',
      badgeEn: 'Foundation Stage',
      waterDemand: 'Low',
      waterDemandKn: 'ಕಡಿಮೆ',
      keyActionKn: 'ಲಘು ಹನಿ ನೀರಾವರಿ, ಬೇರುಗಳ ಬೆಳವಣಿಗೆಗೆ ಟ್ರೈಕೋಡರ್ಮಾದಿಂದ ಬೀಜೋಪಚಾರ.',
      keyActionEn: 'Gentle moisture; Trichoderma bio-seedling treatment for root rot defense.',
      fertilizerKn: 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ & ಆರಂಭಿಕ ಡಿಎಪಿ (DAP)',
      fertilizerEn: 'Well-rotted FYM & basal DAP',
    },
    {
      id: 'veg_flower_initiation',
      dasStart: 21,
      dasEnd: 48,
      nameKn: 'ಹೂವು ಮೂಡುವಿಕೆ (Flower Initiation)',
      nameEn: 'Flower Initiation & Bloom Set',
      category: 'flower',
      icon: '🌸',
      badgeKn: 'ಹೂ ಬಿಡುವ ಹಂತ',
      badgeEn: 'Bloom Transition',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯಲು ನಿಯಮಿತ ಹನಿ ನೀರು ಮತ್ತು ಲಘು ಪೋಷಕಾಂಶಗಳ ಸಿಂಪಡಣೆ.',
      keyActionEn: 'Maintain uniform root zone moisture to eliminate flower drop shock.',
      fertilizerKn: '0:52:34 + ಬೋರಾನ್ (Boron 1g/L)',
      fertilizerEn: 'Foliar 0:52:34 + soluble Boron 20%',
      sprayKn: 'ಹೂವಿನ ಪ್ರಚೋದಕ ಅಮಿನೋ ಆಮ್ಲ',
      sprayEn: 'Bio-stimulant amino acids for floral retention',
    },
    {
      id: 'veg_peak_irrigation',
      dasStart: 49,
      dasEnd: 65,
      nameKn: 'ಗರಿಷ್ಠ ನೀರಾವರಿ & ಕಾಯಿ ಗಾತ್ರ ವೃದ್ಧಿ (Peak Irrigation)',
      nameEn: 'Fruit Bulking & Peak Irrigation',
      category: 'irrigation',
      icon: '🚰',
      badgeKn: 'ಗರಿಷ್ಠ ನೀರು ಬೇಡಿಕೆ',
      badgeEn: 'Peak Water Window',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಕಾಯಿ ಬಿರುಕು ಬಿಡುವುದನ್ನು ತಡೆಗಟ್ಟಲು ಕ್ಯಾಲ್ಸಿಯಂ-ಬೋರಾನ್ ಜೊತೆಗೆ ಏಕರೂಪದ ಹನಿ ನೀರಾವರಿ.',
      keyActionEn: 'Deliver peak daily irrigation requirements; spray Calcium to prevent blossom-end rot.',
      fertilizerKn: '13:0:45 (ಪೊಟ್ಯಾಸಿಯಮ್ ನೈಟ್ರೇಟ್)',
      fertilizerEn: 'Potassium Nitrate 13:0:45 for fruit weight',
      sprayKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು & ಬ್ಲೈಟ್ ತಡೆ',
      sprayEn: 'Systemic borer and early blight safeguard',
    },
    {
      id: 'veg_maturation',
      dasStart: 66,
      dasEnd: 85,
      nameKn: 'ಪಕ್ವತೆ, ಬಣ್ಣ ಬರುವಿಕೆ & ಕಟಾವು',
      nameEn: 'Ripening & Harvest Window',
      category: 'harvest',
      icon: '🌾',
      badgeKn: 'ಕೊಯ್ಲು ಹಂತ',
      badgeEn: 'Harvest Phase',
      waterDemand: 'Tapering',
      waterDemandKn: 'ಕಡಿಮೆಗೊಳಿಸಿ',
      keyActionKn: 'ಕಟಾವಿಗೆ 4 ದಿನ ಮುಂಚೆ ನೀರು ನಿಲ್ಲಿಸಿ, ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆಗೆ ತಕ್ಕಂತೆ ಗ್ರೇಡಿಂಗ್ ಕ್ರೇಟ್‌ಗಳಲ್ಲಿ ಶೇಖರಿಸಿ.',
      keyActionEn: 'Taper off watering to harden crop skin; harvest in cool early morning into ventilated crates.',
    },
  ],
  'Cereals & Millets': [
    {
      id: 'cereal_germination',
      dasStart: 0,
      dasEnd: 15,
      nameKn: 'ಬಿತ್ತನೆ & ಸಸಿ ಚಿಗುರುವ ಹಂತ',
      nameEn: 'Sowing & Crown Root Emergence',
      category: 'sowing',
      icon: '🌱',
      badgeKn: 'ಚಿಗುರು ಹಂತ',
      badgeEn: 'Crown Root Stage',
      waterDemand: 'Low',
      waterDemandKn: 'ಕಡಿಮೆ',
      keyActionKn: 'ಮಣ್ಣಿನಲ್ಲಿ ಹದವಾದ ತೇವಾಂಶ ಕಾಪಾಡುವುದು ಮತ್ತು ಪಕ್ಷಿಗಳಿಂದ ರಕ್ಷಣೆ.',
      keyActionEn: 'Ensure uniform seedbed moisture for synchronised germination.',
      fertilizerKn: 'ಬುಡಕ್ಕೆ ಡಿಎಪಿ (DAP) + ಪೊಟ್ಯಾಷ್',
      fertilizerEn: 'Basal DAP + MOP placement',
    },
    {
      id: 'cereal_tillering',
      dasStart: 16,
      dasEnd: 38,
      nameKn: 'ಕವಲೊಡೆಯುವಿಕೆ (Tillering Stage)',
      nameEn: 'Tillering & Vegetative Sward',
      category: 'vegetative',
      icon: '🌾',
      badgeKn: 'ಕವಲೊಡೆಯುವುದು',
      badgeEn: 'Tillering Wave',
      waterDemand: 'Moderate',
      waterDemandKn: 'ಮಧ್ಯಮ',
      keyActionKn: 'ಎಡೆಕುಂಟೆ ಹೊಡೆದು ಸಾಲುಗಳಲ್ಲಿನ ಕಳೆ ನಿರ್ಮೂಲನೆ ಮತ್ತು ಸಾರಜನಕ ಮೇಲುಗೊಬ್ಬರ.',
      keyActionEn: 'Inter-cultivation harrow to aerate soil and suppress early weeds.',
      fertilizerKn: 'ಯೂರಿಯಾ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್',
      fertilizerEn: 'Top-dressed Urea with Zinc Sulphate',
    },
    {
      id: 'cereal_panicle_initiation',
      dasStart: 39,
      dasEnd: 60,
      nameKn: 'ತೆನೆ ಮೂಡುವಿಕೆ (Flower / Panicle Initiation)',
      nameEn: 'Panicle Initiation & Booting',
      category: 'flower',
      icon: '🌸',
      badgeKn: 'ತೆನೆ ಮೂಡುವ ಹಂತ',
      badgeEn: 'Booting Stage',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ತೆನೆಗಳು ಗರ್ಭ ಕಟ್ಟುವ ಹಂತ. ತೇವಾಂಶದ ಕೊರತೆಯಾಗದಂತೆ ಕಡ್ಡಾಯ ನೀರಾವರಿ.',
      keyActionEn: 'Critical stage: moisture stress now results in sterile florets; ensure full irrigation.',
      fertilizerKn: 'ಪೊಟ್ಯಾಷ್ (MOP) & ಬೋರಾನ್ ಸಿಂಪಡಣೆ',
      fertilizerEn: 'Muriate of Potash + Boron foliar spray',
      sprayKn: 'ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು ತಡೆ',
      sprayEn: 'Stem borer and blast prevention',
    },
    {
      id: 'cereal_peak_irrigation',
      dasStart: 61,
      dasEnd: 85,
      nameKn: 'ಕಾಳು ಹಾಲು ತುಂಬುವಿಕೆ (Peak Irrigation)',
      nameEn: 'Milk & Soft Dough (Peak Irrigation)',
      category: 'irrigation',
      icon: '🚰',
      badgeKn: 'ಕಾಳು ತುಂಬುವ ಹಂತ',
      badgeEn: 'Grain Filling Peak',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಕಾಳುಗಳು ಗಟ್ಟಿಯಾಗಿ ಹೊಳೆಯಲು ನೀರು ಹಾಯಿಸಿ, ಬೆಂಕಿ ರೋಗ ತಡೆ ಸಿಂಪಡಿಸಿ.',
      keyActionEn: 'Provide uninterrupted watering for plump, heavy grain formation.',
      sprayKn: 'ತೆನೆ ಜುಂಗು ಹುಳು & ಬ್ಲಾಸ್ಟ್ ತಡೆ',
      sprayEn: 'Ear-head bug and blast control',
    },
    {
      id: 'cereal_harvest',
      dasStart: 86,
      dasEnd: 115,
      nameKn: 'ಚಿನ್ನದ ಪಕ್ವತೆ & ಕೊಯ್ಲು',
      nameEn: 'Golden Maturity & Harvest',
      category: 'harvest',
      icon: '🌾',
      badgeKn: 'ಕಟಾವು & ಒಕ್ಕಣೆ',
      badgeEn: 'Threshing Phase',
      waterDemand: 'Tapering',
      waterDemandKn: 'ಕಡಿಮೆಗೊಳಿಸಿ',
      keyActionKn: 'ಶೇ.85 ರಷ್ಟು ತೆನೆಗಳು ಹೊಂಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕಟಾವು ನಡೆಸಿ, <12% ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ.',
      keyActionEn: 'Harvest when panicles turn golden brown; solar dry to <12% moisture before APMC dispatch.',
    },
  ],
  Pulses: [
    {
      id: 'pulse_sowing',
      dasStart: 0,
      dasEnd: 14,
      nameKn: 'ಬಿತ್ತನೆ & ಬೇರು ಗಂಟು ಸ್ಥಾಪನೆ',
      nameEn: 'Sowing & Nodule Inoculation',
      category: 'sowing',
      icon: '🌱',
      badgeKn: 'ಬೇರು ಸ್ಥಾಪನೆ',
      badgeEn: 'Rhizobium Stage',
      waterDemand: 'Low',
      waterDemandKn: 'ಕಡಿಮೆ',
      keyActionKn: 'ರೈಜೋಬಿಯಂ ಮತ್ತು ಪಿಎಸ್‌ಬಿಯಿಂದ ಬೀಜೋಪಚಾರ; ಸಾಲುಗಳಲ್ಲಿ ಬಿತ್ತನೆ.',
      keyActionEn: 'Rhizobium bacterial seed coating to encourage prolific root nodule development.',
      fertilizerKn: 'ಡಿಎಪಿ (DAP) + ಗಂಧಕ (Sulphur)',
      fertilizerEn: 'Basal DAP with elemental Sulphur',
    },
    {
      id: 'pulse_vegetative',
      dasStart: 15,
      dasEnd: 35,
      nameKn: 'ಕವಲೊಡೆಯುವಿಕೆ & ಕಳೆ ಕೀಳುವುದು',
      nameEn: 'Branching & Canopy Development',
      category: 'vegetative',
      icon: '🌿',
      badgeKn: 'ಕವಲುಗಳು',
      badgeEn: 'Branching Phase',
      waterDemand: 'Moderate',
      waterDemandKn: 'ಮಧ್ಯಮ',
      keyActionKn: 'ಕಳೆ ಕೀಳುವುದು ಹಾಗೂ ಮಣ್ಣನ್ನು ಸಡಿಲಗೊಳಿಸಿ ಗಾಳಿಯಾಡುವಂತೆ ಮಾಡುವುದು.',
      keyActionEn: 'Manual or mechanical weeding; soil aerated to nourish root nodules.',
    },
    {
      id: 'pulse_flower_initiation',
      dasStart: 36,
      dasEnd: 55,
      nameKn: 'ಹೂ ಬಿಡುವಿಕೆ (Flower Initiation)',
      nameEn: 'Flower Initiation & Pod Set',
      category: 'flower',
      icon: '🌸',
      badgeKn: 'ಹೂವು ಬಿಡುವುದು',
      badgeEn: 'Bloom Explosion',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಪಲ್ಸ್ ಮ್ಯಾಜಿಕ್ ಸಿಂಪಡಣೆ, ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯಲು ನಿಯಮಿತ ಲಘು ನೀರು.',
      keyActionEn: 'Critical bloom timing: spray Pulse Magic booster to minimize floral drop.',
      fertilizerKn: 'ಪಲ್ಸ್ ಮ್ಯಾಜಿಕ್ (Pulse Magic 10g/L)',
      fertilizerEn: 'Karnataka Pulse Magic micronutrient formula',
      sprayKn: 'ಹೆಲಿಕೋವರ್ಪಾ ಮೊಟ್ಟೆ ನಾಶಕ ಸಿಂಪಡಣೆ',
      sprayEn: 'Early oviposition control for Helicoverpa borer',
    },
    {
      id: 'pulse_peak_irrigation',
      dasStart: 56,
      dasEnd: 80,
      nameKn: 'ಕಾಯಿ ದಪ್ಪಗಾಗುವಿಕೆ & ನೀರಾವರಿ (Peak Irrigation)',
      nameEn: 'Pod Bulking & Peak Moisture',
      category: 'irrigation',
      icon: '🚰',
      badgeKn: 'ಕಾಯಿ ತುಂಬುವಿಕೆ',
      badgeEn: 'Pod Development',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ಹತೋಟಿ ಮತ್ತು ಕಾಳು ತುಂಬಲು ನೀರು ಹಾಯಿಸುವುದು.',
      keyActionEn: 'Peak irrigation ensures plump seed size; inspect pods for caterpillar entry holes.',
      sprayKn: 'ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ರಕ್ಷಣೆ',
      sprayEn: 'Targeted pod borer systemic spray',
    },
    {
      id: 'pulse_harvest',
      dasStart: 81,
      dasEnd: 110,
      nameKn: 'ಕಾಯಿ ಒಣಗುವಿಕೆ & ಕಟಾವು',
      nameEn: 'Maturity & Pod Harvest',
      category: 'harvest',
      icon: '🌾',
      badgeKn: 'ಕಟಾವು ಹಂತ',
      badgeEn: 'Harvest Window',
      waterDemand: 'Tapering',
      waterDemandKn: 'ಕಡಿಮೆಗೊಳಿಸಿ',
      keyActionKn: 'ಕಾಯಿಗಳು ಪೂರ್ಣ ಒಣಗಿ ಗರಿಗರಿಯಾದಾಗ ಕಟಾವು ನಡೆಸಿ, ಒಕ್ಕಣೆ ಯಂತ್ರದಲ್ಲಿ ರಾಶಿ ಮಾಡಿ.',
      keyActionEn: 'Reap when 90% pods turn brown and rattle upon shaking; dry thoroughly.',
    },
  ],
  'Commercial & Oilseeds': [
    {
      id: 'comm_sowing',
      dasStart: 0,
      dasEnd: 18,
      nameKn: 'ಬಿತ್ತನೆ & ಆರಂಭಿಕ ಬೇರು ಬೆಳವಣಿಗೆ',
      nameEn: 'Sowing & Root Establishment',
      category: 'sowing',
      icon: '🌱',
      badgeKn: 'ಸ್ಥಾಪನೆ ಹಂತ',
      badgeEn: 'Seedling Vigor',
      waterDemand: 'Low',
      waterDemandKn: 'ಕಡಿಮೆ',
      keyActionKn: 'ಸಾಲುಗಳ ಅಂತರ ಪಾಲಿಸಿ ಬೀಜೋಪಚಾರದೊಂದಿಗೆ ಬಿತ್ತನೆ.',
      keyActionEn: 'Maintain recommended spacing; seed treatment for early sucking pests.',
      fertilizerKn: 'ಸಂಕೀರ್ಣ ಗೊಬ್ಬರ 20:20:0:13',
      fertilizerEn: 'Basal complex 20:20:0:13 with Sulfur',
    },
    {
      id: 'comm_vegetative',
      dasStart: 19,
      dasEnd: 42,
      nameKn: 'ಕವಲೊಡೆಯುವಿಕೆ & ಬುಡಕ್ಕೆ ಮಣ್ಣು',
      nameEn: 'Vegetative Canopy & Earthing Up',
      category: 'vegetative',
      icon: '🌿',
      badgeKn: 'ಬುಡ ಮಣ್ಣು',
      badgeEn: 'Earthing Up',
      waterDemand: 'Moderate',
      waterDemandKn: 'ಮಧ್ಯಮ',
      keyActionKn: 'ಕಳೆ ನಿಯಂತ್ರಣ ಮತ್ತು ಗಿಡಗಳು ಉರುಳದಂತೆ ಭದ್ರವಾಗಿ ಮಣ್ಣು ಏರಿಸುವುದು.',
      keyActionEn: 'Mound soil around stems to prevent wind lodging and suppress weeds.',
    },
    {
      id: 'comm_flower_initiation',
      dasStart: 43,
      dasEnd: 68,
      nameKn: 'ಹೂ ಬಿಡುವಿಕೆ & ಸೂಜಿ ಕಾಳು (Flower Initiation)',
      nameEn: 'Squaring & Flower Initiation',
      category: 'flower',
      icon: '🌸',
      badgeKn: 'ಹೂವು ಮೂಡುವ ಹಂತ',
      badgeEn: 'Flower Stage',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಹೂವು ಕಚ್ಚಲು ಮತ್ತು ಕಾಯಿ ಕಟ್ಟಲು ತೇವಾಂಶ ಒದಗಿಸಿ, ಜಿಪ್ಸಮ್ ಅಥವಾ ಲಘು ಪೋಷಕಾಂಶ ನೀಡಿ.',
      keyActionEn: 'Apply Gypsum; avoid water stress during squaring and flower blooming.',
      fertilizerKn: 'ಜಿಪ್ಸಮ್ (Gypsum) 200 ಕೆಜಿ/ಎಕರೆ',
      fertilizerEn: 'Gypsum application for calcium and sulfur',
      sprayKn: 'ರಸ ಹೀರುವ ಕೀಟಗಳ ನಿಯಂತ್ರಣ',
      sprayEn: 'Sucking pest control with neem or imidacloprid',
    },
    {
      id: 'comm_peak_irrigation',
      dasStart: 69,
      dasEnd: 95,
      nameKn: 'ಕಾಯಿ/ಎಣ್ಣೆ ವೃದ್ಧಿ & ಗರಿಷ್ಠ ನೀರಾವರಿ (Peak Irrigation)',
      nameEn: 'Boll / Seed Bulking (Peak Irrigation)',
      category: 'irrigation',
      icon: '🚰',
      badgeKn: 'ಗರಿಷ್ಠ ತೇವಾಂಶ',
      badgeEn: 'Peak Irrigation',
      waterDemand: 'Peak',
      waterDemandKn: 'ಗರಿಷ್ಠ (Peak)',
      keyActionKn: 'ಎಣ್ಣೆ ಅಥವಾ ನಾರಿನ ಗುಣಮಟ್ಟ ಹೆಚ್ಚಲು ನಿಯಮಿತ ನೀರಾವರಿ, ಎಲೆ ಚುಕ್ಕೆ ರೋಗ ತಡೆ.',
      keyActionEn: 'Critical water requirement; apply fungicide for Tikka / Alternaria leaf spots.',
      sprayKn: 'ಎಲೆ ಚುಕ್ಕೆ ರೋಗ & ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು ತಡೆ',
      sprayEn: 'Leaf spot fungicide and bollworm protection',
    },
    {
      id: 'comm_harvest',
      dasStart: 96,
      dasEnd: 135,
      nameKn: 'ಪಕ್ವತೆ & ವಾಣಿಜ್ಯ ಕಟಾವು',
      nameEn: 'Defoliation & Commercial Harvest',
      category: 'harvest',
      icon: '🌾',
      badgeKn: 'ಕಟಾವು ಹಂತ',
      badgeEn: 'Harvest Ready',
      waterDemand: 'Tapering',
      waterDemandKn: 'ಕಡಿಮೆಗೊಳಿಸಿ',
      keyActionKn: 'ಹದವಾದ ಬಿಸಿಲಿನಲ್ಲಿ ಕೊಯ್ಲು ನಡೆಸಿ, ಗ್ರೇಡಿಂಗ್ ಮಾಡಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗೆ ಸಿದ್ಧಪಡಿಸಿ.',
      keyActionEn: 'Harvest in dry sunny weather; test moisture before warehouse or APMC auction.',
    },
  ],
};

export const CropSeasonTimeline: React.FC<CropSeasonTimelineProps> = ({
  selectedCrop,
  selectedDistrict,
  onSpeakText,
}) => {
  const { language } = useLanguage();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Read current planting date to compute crop age in days
  const [plantingDate, setPlantingDate] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(PLANTING_DATE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed[selectedCrop.id]) return parsed[selectedCrop.id];
        }
      }
    } catch {
      // fallback
    }
    const d = new Date();
    d.setDate(d.getDate() - 22);
    return d.toISOString().split('T')[0];
  });

  // Calculate current crop age
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const plantedDate = new Date(plantingDate);
  plantedDate.setHours(0, 0, 0, 0);
  const currentAgeDays = Math.max(
    0,
    Math.floor((today.getTime() - plantedDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  // Get active crop phases
  const phases =
    CROP_SEASON_PHASES[selectedCrop.group] || CROP_SEASON_PHASES.Vegetables;

  // Selected phase card for detail inspection (defaults to currently active phase)
  const currentActivePhaseIndex = phases.findIndex(
    (p) => currentAgeDays >= p.dasStart && currentAgeDays <= p.dasEnd
  );

  const initialSelectedPhase =
    currentActivePhaseIndex !== -1
      ? phases[currentActivePhaseIndex]
      : currentAgeDays < phases[0].dasStart
      ? phases[0]
      : phases[phases.length - 1];

  const [selectedPhase, setSelectedPhase] = useState<CropTimelinePhase>(initialSelectedPhase);

  // Sync selected phase when crop changes
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(PLANTING_DATE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed[selectedCrop.id]) {
            setPlantingDate(parsed[selectedCrop.id]);
          }
        }
      }
    } catch {
      // ignore
    }

    const newPhases =
      CROP_SEASON_PHASES[selectedCrop.group] || CROP_SEASON_PHASES.Vegetables;
    const matchingIdx = newPhases.findIndex(
      (p) => currentAgeDays >= p.dasStart && currentAgeDays <= p.dasEnd
    );
    setSelectedPhase(
      matchingIdx !== -1
        ? newPhases[matchingIdx]
        : currentAgeDays < newPhases[0].dasStart
        ? newPhases[0]
        : newPhases[newPhases.length - 1]
    );
  }, [selectedCrop.id]);

  // Horizontal scroll controls
  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -260, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 260, behavior: 'smooth' });
    }
  };

  // Convert DAS to estimated calendar date string
  const getPhaseDateRange = (phase: CropTimelinePhase) => {
    const startDate = new Date(plantedDate);
    startDate.setDate(startDate.getDate() + phase.dasStart);
    const endDate = new Date(plantedDate);
    endDate.setDate(endDate.getDate() + phase.dasEnd);

    const fmt = (d: Date) =>
      d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    return `${fmt(startDate)} – ${fmt(endDate)}`;
  };

  // Generate a valid Google Calendar Event URL for any crop season phase or milestone
  const generateGoogleCalendarUrl = (phase: CropTimelinePhase) => {
    const title = language === 'kn' ? `${selectedCrop.kn} - ${phase.nameKn}` : `${selectedCrop.en} - ${phase.nameEn}`;
    const location = `${selectedDistrict.kn} (${selectedDistrict.en}) APMC District, Karnataka`;

    const startDate = new Date(plantedDate);
    startDate.setDate(startDate.getDate() + phase.dasStart);
    const startStr = startDate.toISOString().split('T')[0].replace(/-/g, '') + 'T070000';

    const endDate = new Date(plantedDate);
    endDate.setDate(endDate.getDate() + phase.dasStart);
    const endStr = endDate.toISOString().split('T')[0].replace(/-/g, '') + 'T083000';

    const notes = [
      `🌾 ${selectedCrop.glyph} ${language === 'kn' ? selectedCrop.kn : selectedCrop.en} (${selectedCrop.group})`,
      `⏳ DAS: ${phase.dasStart} to ${phase.dasEnd} Days After Planting`,
      `🚰 Water Demand: ${phase.waterDemand}`,
      `🚜 Key Action: ${language === 'kn' ? phase.keyActionKn : phase.keyActionEn}`,
      phase.fertilizerKn ? `🌱 Nutrition: ${language === 'kn' ? phase.fertilizerKn : phase.fertilizerEn}` : '',
      phase.sprayKn ? `🛡️ Spray: ${language === 'kn' ? phase.sprayKn : phase.sprayEn}` : '',
      `\n[Raitha Sahayaka - Karnataka Agricultural Calendar]`
    ].filter(Boolean).join('\n');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `🌾 ${title}`,
      dates: `${startStr}/${endStr}`,
      details: notes,
      location,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  // Water demand color badge
  const getWaterDemandBadge = (demand: CropTimelinePhase['waterDemand']) => {
    switch (demand) {
      case 'Peak':
        return 'bg-sky-100 text-sky-900 border-sky-300 font-bold';
      case 'Moderate':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'Tapering':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'Low':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Header with Title and Scroll Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-900 text-amber-300 flex items-center justify-center font-bold text-lg shadow-sm shrink-0 mt-0.5">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <span>{selectedCrop.glyph} {language === 'kn' ? selectedCrop.kn : selectedCrop.en}</span>
              <span className="text-slate-300">·</span>
              <span>{language === 'kn' ? 'ಬೆಳೆ ಋತುಮಾನ ವೇಳಾಪಟ್ಟಿ' : 'Crop Season Lifecycle Timeline'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              {language === 'kn' ? 'ಬೆಳೆ ಬೆಳವಣಿಗೆಯ ಹಂತಗಳ ಸಮಗ್ರ ಟೈಮ್‌ಲೈನ್' : 'Crop Growth Stages & Season Timeline'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {language === 'kn'
                ? 'ಹೂ ಬಿಡುವಿಕೆ (Flower Initiation), ಗರಿಷ್ಠ ನೀರಾವರಿ (Peak Irrigation) ಮತ್ತು ಕಟಾವು ಹಂತಗಳನ್ನು ಸರಾಗವಾಗಿ ಪರಿಶೀಲಿಸಿ.'
                : 'Scroll through the entire season to anticipate critical milestones like Flower Initiation, Peak Irrigation, and Harvest.'}
            </p>
          </div>
        </div>

        {/* Current Crop Age Counter & Scroll Arrows */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <Clock className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {language === 'kn' ? 'ಪ್ರಸ್ತುತ ವಯಸ್ಸು:' : 'Current Age:'}
            </span>
            <span className="font-mono text-emerald-950 font-extrabold bg-white px-1.5 py-0.2 rounded border border-emerald-200">
              {currentAgeDays} {language === 'kn' ? 'ದಿನ' : 'Days'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleScrollLeft}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 transition-colors cursor-pointer"
              title="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleScrollRight}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 transition-colors cursor-pointer"
              title="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* HORIZONTAL TIMELINE SCROLLER */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-3 overflow-x-auto pb-4 pt-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent snap-x"
        >
          {phases.map((phase, idx) => {
            const isCurrent = currentAgeDays >= phase.dasStart && currentAgeDays <= phase.dasEnd;
            const isCompleted = currentAgeDays > phase.dasEnd;
            const isSelected = selectedPhase.id === phase.id;
            const isUpcoming = currentAgeDays < phase.dasStart;

            return (
              <div
                key={phase.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedPhase(phase);
                  if (onSpeakText) {
                    const speech =
                      language === 'kn'
                        ? `${phase.nameKn}. ಬಿತ್ತನೆಯಾದ ${phase.dasStart} ರಿಂದ ${phase.dasEnd} ದಿನಗಳು. ನೀರು ಬೇಡಿಕೆ: ${phase.waterDemandKn}. ಪ್ರಮುಖ ಕೆಲಸ: ${phase.keyActionKn}`
                        : `${phase.nameEn}. Days ${phase.dasStart} to ${phase.dasEnd}. Water requirement: ${phase.waterDemand}. Key action: ${phase.keyActionEn}`;
                    onSpeakText(speech, language);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedPhase(phase);
                  }
                }}
                className={`snap-start shrink-0 w-64 sm:w-72 p-4 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between relative group ${
                  isSelected
                    ? 'ring-2 ring-emerald-700 border-emerald-600 bg-emerald-50/70 shadow-md'
                    : isCurrent
                    ? 'border-emerald-500 bg-white shadow-sm hover:border-emerald-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Step Connector Line at Top */}
                <div className="flex items-center justify-between w-full mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl">{phase.icon}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      DAS {phase.dasStart}–{phase.dasEnd}
                    </span>
                  </div>

                  {/* Status Indicator */}
                  {isCurrent ? (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-700 text-white animate-pulse">
                      {language === 'kn' ? 'ಈಗ ನಡೆಯುತ್ತಿದೆ' : 'Active Now'}
                    </span>
                  ) : isCompleted ? (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{language === 'kn' ? 'ಮುಗಿದಿದೆ' : 'Done'}</span>
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {language === 'kn' ? `ಇನ್ನೂ ${phase.dasStart - currentAgeDays} ದಿನಗಳಲ್ಲಿ` : `In ${phase.dasStart - currentAgeDays}d`}
                    </span>
                  )}
                </div>

                {/* Phase Title */}
                <div className="space-y-1 mb-3">
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-900 line-clamp-2">
                    {language === 'kn' ? phase.nameKn : phase.nameEn}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500 block">
                    📅 {getPhaseDateRange(phase)}
                  </span>
                </div>

                {/* Water Demand & Category Tag */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Droplet className="w-3 h-3 text-sky-600" />
                    <span>{language === 'kn' ? 'ನೀರು:' : 'Water:'}</span>
                    <strong className="text-slate-800">
                      {language === 'kn' ? phase.waterDemandKn : phase.waterDemand}
                    </strong>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={generateGoogleCalendarUrl(phase)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-900 transition-colors"
                      title="Add this milestone to Google Calendar"
                    >
                      <Calendar className="w-3 h-3 text-emerald-700" />
                    </a>

                    <span className={`px-2 py-0.5 rounded-md border text-[9px] font-bold ${getWaterDemandBadge(phase.waterDemand)}`}>
                      {language === 'kn' ? phase.badgeKn : phase.badgeEn}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EXPANDED PHASE DETAIL CARD (Displays rich agronomic advice for clicked phase) */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-xl shrink-0">
              {selectedPhase.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                <span>{language === 'kn' ? selectedPhase.badgeKn : selectedPhase.badgeEn}</span>
                <span className="text-emerald-400">·</span>
                <span>DAS {selectedPhase.dasStart} to {selectedPhase.dasEnd}</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-white">
                {language === 'kn' ? selectedPhase.nameKn : selectedPhase.nameEn}
              </h4>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-200 bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/10">
              <Calendar className="w-4 h-4 text-amber-300" />
              <span>{getPhaseDateRange(selectedPhase)}</span>
            </div>

            {/* Direct Google Calendar Export CTA for Selected Phase */}
            <a
              href={generateGoogleCalendarUrl(selectedPhase)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-emerald-950 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 shrink-0"
              title="Add this stage to Google Calendar"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'Google Cal ಗೆ ಸೇರಿಸಿ' : 'Add to Google Cal'}</span>
            </a>
          </div>
        </div>

        {/* Phase Action and Prescription Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* Key Farming Action */}
          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10 space-y-1">
            <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider block">
              🚜 {language === 'kn' ? 'ಪ್ರಮುಖ ಕೃಷಿ ನಿರ್ವಹಣೆ / Key Action' : 'Field Action'}
            </span>
            <p className="text-emerald-100 leading-relaxed font-medium">
              {language === 'kn' ? selectedPhase.keyActionKn : selectedPhase.keyActionEn}
            </p>
          </div>

          {/* Water & Irrigation Strategy */}
          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10 space-y-1">
            <span className="text-[10px] text-sky-300 uppercase font-bold tracking-wider block">
              🚰 {language === 'kn' ? 'ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ / Irrigation' : 'Moisture Strategy'}
            </span>
            <p className="text-emerald-100 leading-relaxed font-medium">
              {language === 'kn'
                ? `ನೀರಿನ ಪ್ರಮಾಣ: ${selectedPhase.waterDemandKn}. ತೇವಾಂಶ ಕೊರತೆಯಾಗದಂತೆ ಹನಿ ನೀರಾವರಿ ಪಾಲಿಸಿ.`
                : `Requirement: ${selectedPhase.waterDemand}. Maintain uniform soil tension.`}
            </p>
          </div>

          {/* Fertilizer or Spray Prescription */}
          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10 space-y-1">
            <span className="text-[10px] text-emerald-300 uppercase font-bold tracking-wider block">
              🌱 {language === 'kn' ? 'ಪೋಷಕಾಂಶ & ಸಿಂಪಡಣೆ ಸಲಹೆ / Nutrient' : 'Nutrition & Spray'}
            </span>
            <p className="text-emerald-100 leading-relaxed font-medium">
              {selectedPhase.fertilizerKn
                ? (language === 'kn' ? selectedPhase.fertilizerKn : selectedPhase.fertilizerEn)
                : selectedPhase.sprayKn
                ? (language === 'kn' ? selectedPhase.sprayKn : selectedPhase.sprayEn)
                : (language === 'kn' ? 'ಸಾಮಾನ್ಯ ನಿಗಾ ವಹಿಸಿ ಮತ್ತು ಕೊಯ್ಲಿಗೆ ಕ್ರೇಟುಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ.' : 'Routine monitoring & harvest preparation.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
