import { Crop, Mandi, District } from '../types';

export type { Crop, Mandi, District };

export interface Vehicle {
  id: string;
  name: string;
  en: string;
  kn: string;
  capacityKg: number;
  ratePerKm: number;
  costPerKm: number;
  baseFare: number;
}

export interface MarketplaceLot {
  id: string;
  cropId: string;
  farmerName: string;
  farmerPhone: string;
  districtId: string;
  placeName: string;
  qtyKg: number;
  askingPricePerKg: number;
  isOrganic: boolean;
  notes: string;
  listedDate: string;
}

export interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  note: string;
}

export interface OrderItem {
  id: string;
  lotId: string;
  cropId: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  farmerName: string;
  farmerPhone: string;
  originDistrict: string;
  originPlace: string;
  buyerName: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  vehicleId: string;
  distanceKm: number;
  transportCharge: number;
  totalProductAmount: number;
  totalAmount: number;
  paymentMode: 'online' | 'bank_transfer' | 'cod';
  paymentStatus: 'paid' | 'pending';
  status: string;
  placedAt: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  timeline: OrderTimelineEvent[];
}

export interface BuyerProfile {
  id: string;
  name: string;
  type: string;
  location: string;
  city: string;
  rating: number;
  crops: string[];
  phone: string;
  verified: boolean;
}

export interface GovernmentScheme {
  id: string;
  titleEn: string;
  titleKn: string;
  department: string;
  sponsor: string;
  subsidyAmount: string;
  benefit: string;
  descriptionEn: string;
  descriptionKn: string;
  eligibilityEn: string;
  eligibilityKn: string;
  eligibility: string;
  officialUrl: string;
  documents: string[];
  deadline: string;
  category: 'income' | 'irrigation' | 'subsidy' | 'insurance';
}

export interface CropDisease {
  id: string;
  cropId: string;
  crop: string;
  name: string;
  nameEn: string;
  nameKn: string;
  pathogen: string;
  severity: 'low' | 'medium' | 'high';
  symptoms: string[];
  symptomsEn: string;
  symptomsKn: string;
  organicRemedy: string;
  chemicalRemedy: string;
  cureEn: string;
  cureKn: string;
  prevention: string;
  preventEn: string;
  preventKn: string;
}

export interface FPOActiveLot {
  cropNameEn: string;
  cropNameKn: string;
  grade: string;
  offeringPricePerKg: number;
  quantityMT: number;
  harvestWindow: string;
}

export interface FPOOrganization {
  id: string;
  districtId: string;
  promoter: 'NABARD' | 'SFAC' | 'NCDC' | 'KAPPEC';
  registrationNumber: string;
  talukEn: string;
  talukKn: string;
  establishedYear: number;
  name: string;
  nameEn: string;
  nameKn: string;
  district: string;
  memberCount: number;
  members: number;
  capacityPerMonthMT: number;
  primaryCropsEn: string[];
  primaryCropsKn: string[];
  giTaggedCrops: string[];
  certifications: string[];
  contactPerson: string;
  leadContact: string;
  contactRole: string;
  address: string;
  contactPhone: string;
  phone: string;
  specialty: string;
  activeLots: FPOActiveLot[];
}

export const CROPS: Crop[] = [
  { id: 'tomato', en: 'Tomato', kn: 'ಟೊಮೆಟೊ', base: 34, group: 'Vegetables', variety: 'Hybrid / Naati', glyph: '🍅' },
  { id: 'onion', en: 'Onion', kn: 'ಈರುಳ್ಳಿ', base: 26, group: 'Vegetables', variety: 'Bellary / Red', glyph: '🧅' },
  { id: 'potato', en: 'Potato', kn: 'ಆಲೂಗಡ್ಡೆ', base: 28, group: 'Vegetables', variety: 'Hassan Table', glyph: '🥔' },
  { id: 'ragi', en: 'Ragi (Finger Millet)', kn: 'ರಾಗಿ', base: 42, group: 'Cereals & Millets', variety: 'GPU-28 Organic', glyph: '🌾' },
  { id: 'paddy', en: 'Paddy (Sona Masuri)', kn: 'ಭತ್ತ (ಸೋನಾ ಮಸೂರಿ)', base: 24, group: 'Cereals & Millets', variety: 'Grade A Raw', glyph: '🌾' },
  { id: 'chilli', en: 'Byadgi Chilli', kn: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ', base: 420, group: 'Plantation & Spices', variety: 'Kaddi Wrinkled', glyph: '🌶️' },
  { id: 'arecanut', en: 'Arecanut (Supari)', kn: 'ಅಡಿಕೆ (ಬೆಟ್ಟೆ/ರಾಶಿ)', base: 480, group: 'Plantation & Spices', variety: 'Rasi / Bette', glyph: '🥥' },
  { id: 'cotton', en: 'Cotton (Kapas)', kn: 'ಹತ್ತಿ', base: 72, group: 'Commercial & Oilseeds', variety: 'Medium Staple', glyph: '☁️' },
  { id: 'tur', en: 'Tur Dal (Red Gram)', kn: 'ತೊಗರಿ ಬೇಳೆ', base: 78, group: 'Pulses', variety: 'Gulbarga Bold', glyph: '🫘' },
  { id: 'maize', en: 'Maize (Corn)', kn: 'ಮೆಕ್ಕೆಜೋಳ', base: 22, group: 'Cereals & Millets', variety: 'Yellow Dent', glyph: '🌽' },
  { id: 'groundnut', en: 'Groundnut', kn: 'ಶೇಂಗಾ (ನೆಲಕಡಲೆ)', base: 68, group: 'Commercial & Oilseeds', variety: 'Bold Pods', glyph: '🥜' },
  { id: 'coffee', en: 'Coffee Robusta', kn: 'ಕಾಫಿ (ರೊಬಸ್ಟಾ)', base: 320, group: 'Plantation & Spices', variety: 'Coorg Parchment', glyph: '☕' },
  { id: 'banana', en: 'Banana (Cavendish)', kn: 'ಬಾಳೆಹಣ್ಣು (ಪಚ್ಚಬಾಳೆ)', base: 22, group: 'Fruits', variety: 'Grand Naine', glyph: '🍌' },
  { id: 'mango', en: 'Mango (Alphonso / Totapuri)', kn: 'ಮಾವು (ಅಲ್ಫೋನ್ಸೋ / ಬಾದಾಮಿ)', base: 65, group: 'Fruits', variety: 'Kolar / Ramanagara', glyph: '🥭' },
  { id: 'green_chilli', en: 'Green Chilli', kn: 'ಹಸಿಮೆಣಸಿನಕಾಯಿ', base: 45, group: 'Vegetables', variety: 'Fresh Local', glyph: '🌶️' },
  { id: 'brinjal', en: 'Brinjal (Eggplant)', kn: 'ಬದನೆಕಾಯಿ', base: 32, group: 'Vegetables', variety: 'Purple Long / Round', glyph: '🍆' },
  { id: 'cabbage', en: 'Cabbage', kn: 'ಕೋಸು (ಎಕೋಸು)', base: 18, group: 'Vegetables', variety: 'Fresh Green Head', glyph: '🥬' },
  { id: 'cauliflower', en: 'Cauliflower', kn: 'ಹೂಕೋಸು', base: 25, group: 'Vegetables', variety: 'Snowball White', glyph: '🥦' },
  { id: 'carrot', en: 'Carrot', kn: 'ಕ್ಯಾರೆಟ್', base: 38, group: 'Vegetables', variety: 'Ooty / Local Red', glyph: '🥕' },
  { id: 'beans', en: 'French Beans', kn: 'ಫ್ರೆಂಚ್ ಬೀನ್ಸ್', base: 48, group: 'Vegetables', variety: 'Bush Beans', glyph: '🫘' },
  { id: 'capsicum', en: 'Capsicum (Bell Pepper)', kn: 'ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ', base: 52, group: 'Vegetables', variety: 'Green / Yellow / Red', glyph: '🫑' },
  { id: 'cucumber', en: 'Cucumber', kn: 'ಸೌತೆಕಾಯಿ', base: 20, group: 'Vegetables', variety: 'Salad / Field', glyph: '🥒' },
  { id: 'bitter_gourd', en: 'Bitter Gourd', kn: 'ಹಾಗಲಕಾಯಿ', base: 40, group: 'Vegetables', variety: 'Local Green', glyph: '🥒' },
  { id: 'bottle_gourd', en: 'Bottle Gourd', kn: 'ಸೋರೆಕಾಯಿ', base: 22, group: 'Vegetables', variety: 'Long / Round', glyph: '🥒' },
  { id: 'ridge_gourd', en: 'Ridge Gourd', kn: 'ಹೀರೆಕಾಯಿ', base: 38, group: 'Vegetables', variety: 'Ribbed Local', glyph: '🥒' },
  { id: 'snake_gourd', en: 'Snake Gourd', kn: 'ಪಡವಲಕಾಯಿ', base: 30, group: 'Vegetables', variety: 'Long Striped', glyph: '🥒' },
  { id: 'pumpkin', en: 'Pumpkin', kn: 'ಕುಂಬಳಕಾಯಿ', base: 18, group: 'Vegetables', variety: 'Yellow / Red', glyph: '🎃' },
  { id: 'okra', en: 'Okra (Ladies Finger)', kn: 'ಬೆಂಡೆಕಾಯಿ', base: 35, group: 'Vegetables', variety: 'Selection 4', glyph: '🟢' },
  { id: 'radish', en: 'Radish', kn: 'ಮೂಲಂಗಿ', base: 22, group: 'Vegetables', variety: 'White Pusa', glyph: '🥕' },
  { id: 'beetroot', en: 'Beetroot', kn: 'ಬೀಟ್‌ರೂಟ್', base: 32, group: 'Vegetables', variety: 'Dark Red Globe', glyph: '🔴' },
  { id: 'garlic', en: 'Garlic', kn: 'ಬೆಳ್ಳುಳ್ಳಿ', base: 140, group: 'Plantation & Spices', variety: 'Ooty / Local Bold', glyph: '🧄' },
  { id: 'ginger', en: 'Ginger', kn: 'ಶುಂಠಿ', base: 95, group: 'Plantation & Spices', variety: 'Fresh Rhizome', glyph: '🫚' },
  { id: 'coriander', en: 'Coriander Leaves', kn: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', base: 45, group: 'Vegetables', variety: 'Green Bunch', glyph: '🌿' },
  { id: 'curry_leaves', en: 'Curry Leaves', kn: 'ಕರಿಬೇವಿನ ಸೊಪ್ಪು', base: 30, group: 'Vegetables', variety: 'Fresh Sprigs', glyph: '🍃' },
  { id: 'mint', en: 'Mint (Pudina)', kn: 'ಪುದೀನಾ', base: 50, group: 'Vegetables', variety: 'Aromatic Fresh', glyph: '🌿' },
  { id: 'lemon', en: 'Lemon / Lime', kn: 'ನಿಂಬೆಹಣ್ಣು', base: 55, group: 'Fruits', variety: 'Balaji Seedless', glyph: '🍋' },
  { id: 'papaya', en: 'Papaya', kn: 'ಪರಂಗಿ ಹಣ್ಣು', base: 24, group: 'Fruits', variety: 'Red Lady', glyph: '🍈' },
  { id: 'sapota', en: 'Sapota (Chikoo)', kn: 'ಸಪೋಟ (ಚಿಕ್ಕು)', base: 45, group: 'Fruits', variety: 'Cricket Ball', glyph: '🟤' },
  { id: 'pomegranate', en: 'Pomegranate', kn: 'ದಾಳಿಂಬೆ', base: 110, group: 'Fruits', variety: 'Bhagwa Super', glyph: '🍎' },
  { id: 'guava', en: 'Guava', kn: 'ಪೇರಳೆ ಹಣ್ಣು (ಸಿಬೆ)', base: 38, group: 'Fruits', variety: 'Allahabad Safeda', glyph: '🍐' },
  { id: 'pineapple', en: 'Pineapple', kn: ' ಅನಾನಸ್', base: 42, group: 'Fruits', variety: 'Queen / Mauritius', glyph: '🍍' },
  { id: 'watermelon', en: 'Watermelon', kn: 'ಕಲ್ಲಂಗಡಿ', base: 18, group: 'Fruits', variety: 'Sugar Baby', glyph: '🍉' },
  { id: 'muskmelon', en: 'Muskmelon', kn: 'ಖರ್ಬೂಜ', base: 28, group: 'Fruits', variety: 'Netted Sweet', glyph: '🍈' },
  { id: 'custard_apple', en: 'Custard Apple (Seethaphal)', kn: 'ಸೀತಾಫಲ', base: 60, group: 'Fruits', variety: 'Wild Harvest', glyph: '🍏' },
  { id: 'jackfruit', en: 'Jackfruit', kn: 'ಹಲಸಿನ ಹಣ್ಣು', base: 25, group: 'Fruits', variety: 'Raw & Ripe', glyph: '🍈' },
  { id: 'mosambi', en: 'Sweet Orange (Mosambi)', kn: 'ಮೋಸಂಬಿ', base: 52, group: 'Fruits', variety: 'Satgudi', glyph: '🍊' },
  { id: 'grapes', en: 'Grapes', kn: 'ದ್ರಾಕ್ಷಿ', base: 75, group: 'Fruits', variety: 'Tas-e-Ganesh / Black', glyph: '🍇' },
  { id: 'turmeric', en: 'Turmeric (Haldi)', kn: 'ಅರಿಶಿನ', base: 125, group: 'Plantation & Spices', variety: 'Salem Bold', glyph: '🟡' },
  { id: 'tamarind', en: 'Tamarind', kn: 'ಹುಣಸೆಹಣ್ಣು', base: 95, group: 'Plantation & Spices', variety: 'Seedless Slab', glyph: '🟫' },
  { id: 'pepper', en: 'Black Pepper', kn: 'ಕಾಳುಮೆಣಸು', base: 580, group: 'Plantation & Spices', variety: 'Malabar Bold', glyph: '⚫' },
  { id: 'cardamom', en: 'Cardamom', kn: 'ಏಲಕ್ಕಿ', base: 1450, group: 'Plantation & Spices', variety: 'Alleppey Green', glyph: '🟢' },
  { id: 'clove', en: 'Clove', kn: 'ಲವಂಗ', base: 850, group: 'Plantation & Spices', variety: 'Aromatic Buds', glyph: '🤎' },
  { id: 'vanilla', en: 'Vanilla Pods', kn: 'ವೆನಿಲ್ಲಾ', base: 3200, group: 'Plantation & Spices', variety: 'Cured Grade A', glyph: '🌿' },
  { id: 'sunflower', en: 'Sunflower', kn: 'ಸೂರ್ಯಕಾಂತಿ', base: 64, group: 'Commercial & Oilseeds', variety: 'High Oil', glyph: '🌻' },
  { id: 'safflower', en: 'Safflower (Kusubee)', kn: 'ಕುಸುಬಿ', base: 58, group: 'Commercial & Oilseeds', variety: 'Annigeri-1', glyph: '🌼' },
  { id: 'soybean', en: 'Soybean', kn: 'ಸೋಯಾಬಿನ್', base: 48, group: 'Commercial & Oilseeds', variety: 'JS-335', glyph: '🫘' },
  { id: 'castor', en: 'Castor Seed', kn: 'ಹರಳು (ಅರ್ಣಾ)', base: 62, group: 'Commercial & Oilseeds', variety: 'DCH-177 Hybrid', glyph: '🌱' },
  { id: 'sesame', en: 'Sesame (Til)', kn: 'ಎಳ್ಳು (ನವಣೆ)', base: 115, group: 'Commercial & Oilseeds', variety: 'White / Black', glyph: '⚪' },
  { id: 'niger', en: 'Niger Seed (Uchellu)', kn: 'ಉಳ್ಳೆಚು (ಹುಚ್ಚೆಳ್ಳು)', base: 78, group: 'Commercial & Oilseeds', variety: 'RN-7', glyph: '🟤' },
  { id: 'linseed', en: 'Linseed (Alsi)', kn: 'ಅಗಸೆಬೀಜ', base: 70, group: 'Commercial & Oilseeds', variety: 'Local Brown', glyph: '🟤' },
  { id: 'jowar', en: 'Jowar (Sorghum)', kn: 'ಜೋಳ (ಬಿಳಿ/ಹಳದಿ)', base: 36, group: 'Cereals & Millets', variety: 'Muguthi / White Jowar', glyph: '🌾' },
  { id: 'bajra', en: 'Bajra (Pearl Millet)', kn: 'ಸಜ್ಜೆ', base: 32, group: 'Cereals & Millets', variety: 'Hybrid Grain', glyph: '🌾' },
  { id: 'wheat', en: 'Wheat', kn: 'ಗೋಧಿ', base: 35, group: 'Cereals & Millets', variety: 'Lokwan / Durum', glyph: '🌾' },
  { id: 'navane', en: 'Foxtail Millet (Navane)', kn: 'ನವಣೆ', base: 48, group: 'Cereals & Millets', variety: 'Organic Dryland', glyph: '🌾' },
  { id: 'same', en: 'Little Millet (Same)', kn: 'ಸಾಮೆ', base: 52, group: 'Cereals & Millets', variety: 'Nutri-Cereal', glyph: '🌾' },
  { id: 'baragu', en: 'Proso Millet (Baragu)', kn: 'ಬರಗು', base: 46, group: 'Cereals & Millets', variety: 'Traditional', glyph: '🌾' },
  { id: 'korale', en: 'Kodo Millet (Korale)', kn: 'ಹಾರ್ಕ / ಕೋರಲೆ', base: 50, group: 'Cereals & Millets', variety: 'High Fiber', glyph: '🌾' },
  { id: 'urad', en: 'Urad Dal (Black Gram)', kn: 'ಉದ್ದಿನ ಬೇಳೆ', base: 92, group: 'Pulses', variety: 'Bold Black', glyph: '🫘' },
  { id: 'moong', en: 'Moong Dal (Green Gram)', kn: 'ಹೆಸರು ಕಾಳು', base: 98, group: 'Pulses', variety: 'Chinba Green', glyph: '🫘' },
  { id: 'horse_gram', en: 'Horse Gram (Hurali)', kn: 'ಹುರುಳಿ', base: 54, group: 'Pulses', variety: 'Dryland Red', glyph: '🫘' },
  { id: 'cowpea', en: 'Cowpea (Alasande)', kn: 'ಅಲಸಂದೆ ಕಾಳು', base: 65, group: 'Pulses', variety: 'White / Red', glyph: '🫘' },
  { id: 'avarekalu', en: 'Field Bean (Avarekalu)', kn: 'ಅವರೆಕಾಳು', base: 72, group: 'Pulses', variety: 'Fresh / Dry Season', glyph: '🫘' },
  { id: 'bengal_gram', en: 'Bengal Gram (Chana / Kaddale)', kn: 'ಕಡಲೆ ಬೇಳೆ', base: 64, group: 'Pulses', variety: 'Desi / Kabuli', glyph: '🫘' },
  { id: 'green_peas', en: 'Green Peas', kn: 'ಹಸಿರು ಬಟಾಣಿ', base: 55, group: 'Pulses', variety: 'Fresh Pods', glyph: '🟢' },
  { id: 'coconut', en: 'Coconut (Dry Copra / Open)', kn: 'ತೆಂಗಿನಕಾಯಿ (ಒಣ ಕೊಬ್ಬರಿ)', base: 42, group: 'Plantation & Spices', variety: 'Tiptur Copra', glyph: '🥥' },
  { id: 'tender_coconut', en: 'Tender Coconut (Elaneir)', kn: 'ಎಳನೀರು', base: 30, group: 'Plantation & Spices', variety: 'Sweet Water', glyph: '🥥' },
  { id: 'cashew', en: 'Cashew Nut (Raw)', kn: 'ಗೋಡಂಬಿ (ಖಾಮ್)', base: 140, group: 'Plantation & Spices', variety: 'Vengurla-4', glyph: '🥜' },
  { id: 'betel_leaves', en: 'Betel Vine Leaves (Vilyedele)', kn: 'ವೀಳ್ಯದೆಲೆ', base: 110, group: 'Plantation & Spices', variety: 'Mysuru Karpoora', glyph: '🍃' },
  { id: 'silk_cocoon', en: 'Mulberry Silk Cocoon', kn: 'ರೇಷ್ಮೆಗೂಡು (ಬಿಳಿ/ದ್ವಿತೀಯ)', base: 520, group: 'Commercial & Oilseeds', variety: 'Bivoltine Grade A', glyph: '🐛' },
  { id: 'jasmine', en: 'Jasmine Flower (Mallige)', kn: 'ಮಲ್ಲಿಗೆ ಹೂವು', base: 350, group: 'Flowers', variety: 'Mysuru / Udupi Mallige', glyph: '🌸' },
  { id: 'chrysanthemum', en: 'Chrysanthemum (Sevanthige)', kn: 'ಸೇವಂತಿಗೆ ಹೂವು', base: 120, group: 'Flowers', variety: 'Yellow / White', glyph: '🌼' },
  { id: 'rose', en: 'Rose (Gulabi)', kn: 'ಗುಲಾಬಿ ಹೂವು', base: 140, group: 'Flowers', variety: 'Bangalore Red', glyph: '🌹' },
  { id: 'marigold', en: 'Marigold (Chendu Hu)', kn: 'ಚೆಂಡು ಹೂವು', base: 45, group: 'Flowers', variety: 'Orange / Lemon Ball', glyph: '🏵️' },
  { id: 'crossandra', en: 'Crossandra (Kanaka Ambara)', kn: 'ಕನಕಾಂಬರ', base: 650, group: 'Flowers', variety: 'Deep Orange', glyph: '🌺' },
  { id: 'sugarcane', en: 'Sugarcane (Kabbina)', kn: 'ಕಬ್ಬು', base: 3.5, group: 'Commercial & Oilseeds', variety: 'FRP Certified Ton', glyph: '🎋' },
  { id: 'fodder_maize', en: 'Fodder Maize', kn: 'ಮೇವಿನ ಜೋಳ', base: 8, group: 'Commercial & Oilseeds', variety: 'Green Cattle Feed', glyph: '🌿' },
  { id: 'napier_grass', en: 'Napier Grass', kn: 'ನೇಪಿಯರ್ ಹುಲ್ಲು', base: 6, group: 'Commercial & Oilseeds', variety: 'Super Hybrid', glyph: '🌾' },
  { id: 'tobacco', en: 'Tobacco', kn: 'ತಂಬಾಕು', base: 145, group: 'Commercial & Oilseeds', variety: 'FCV Virginia', glyph: '🍃' },
  { id: 'rubber', en: 'Rubber Sheets', kn: 'ರಬ್ಬರ್ ಶೀಟ್', base: 185, group: 'Commercial & Oilseeds', variety: 'RSS-4', glyph: '🪵' },
  { id: 'aloe_vera', en: 'Aloe Vera', kn: 'ಲೋಳೆಸರ', base: 15, group: 'Medicinal & Aromatic', variety: 'Barbadensis Miller', glyph: '🌿' },
  { id: 'amla', en: 'Amla (Indian Gooseberry)', kn: 'ನೆಲ್ಲಿಕಾಯಿ', base: 35, group: 'Fruits', variety: 'FR-7 / Banarasi', glyph: '🟢' },
  { id: 'drumstick', en: 'Drumstick (Nuggekai)', kn: 'ನುಗ್ಗೆಕಾಯಿ', base: 45, group: 'Vegetables', variety: 'PKM-1 Long', glyph: '🥢' },
];

export const DISTRICTS: District[] = [
  { id: 'kolar', en: 'Kolar', kn: 'ಕೋಲಾರ', lat: 13.1367, lng: 78.1292, zone: 'Eastern Dry' },
  { id: 'bangalore', en: 'Bangalore Urban', kn: 'ಬೆಂಗಳೂರು ನಗರ', lat: 12.9716, lng: 77.5946, zone: 'Southern Dry' },
  { id: 'tumakuru', en: 'Tumakuru', kn: 'ತುಮಕೂರು', lat: 13.3379, lng: 77.1173, zone: 'Central Dry' },
  { id: 'mysuru', en: 'Mysuru', kn: 'ಮೈಸೂರು', lat: 12.2958, lng: 76.6394, zone: 'Southern Transition' },
  { id: 'hassan', en: 'Hassan', kn: 'ಹಾಸನ', lat: 13.0068, lng: 76.1004, zone: 'Southern Transition' },
  { id: 'shivamogga', en: 'Shivamogga', kn: 'ಶಿವಮೊಗ್ಗ', lat: 13.9299, lng: 75.5681, zone: 'Hilly Zone' },
  { id: 'davanagere', en: 'Davanagere', kn: 'ದಾವಣಗೆರೆ', lat: 14.4644, lng: 75.9218, zone: 'Northern Transition' },
  { id: 'hubballi', en: 'Dharwad (Hubballi)', kn: 'ಧಾರವಾಡ / ಹುಬ್ಬಳ್ಳಿ', lat: 15.3647, lng: 75.124, zone: 'Northern Transition' },
  { id: 'haveri', en: 'Haveri (Byadgi)', kn: 'ಹಾವೇರಿ (ಬ್ಯಾಡಗಿ)', lat: 14.7936, lng: 75.4053, zone: 'Northern Transition' },
  { id: 'kalaburagi', en: 'Kalaburagi', kn: 'ಕಲಬುರಗಿ', lat: 17.3297, lng: 76.8343, zone: 'North-Eastern Dry' },
  { id: 'raichur', en: 'Raichur', kn: 'ರಾಯಚೂರು', lat: 16.2076, lng: 77.3466, zone: 'North-Eastern Dry' },
  { id: 'belagavi', en: 'Belagavi', kn: 'ಬೆಳಗಾವಿ', lat: 15.8497, lng: 74.4977, zone: 'Northern Transition' },
  { id: 'mangaluru', en: 'Dakshina Kannada (Mangaluru)', kn: 'ದಕ್ಷಿಣ ಕನ್ನಡ (ಮಂಗಳೂರು)', lat: 12.9141, lng: 74.856, zone: 'Coastal Zone' },
  { id: 'udupi', en: 'Udupi', kn: 'ಉಡುಪಿ', lat: 13.3409, lng: 74.7421, zone: 'Coastal Zone' },
  { id: 'chikmagalur', en: 'Chikkamagaluru', kn: 'ಚಿಕ್ಕಮಗಳೂರು', lat: 13.3153, lng: 75.7754, zone: 'Hilly Zone' },
  { id: 'mandya', en: 'Mandya', kn: 'ಮಂಡ್ಯ', lat: 12.5218, lng: 76.8956, zone: 'Southern Dry' },
  { id: 'ramanagara', en: 'Ramanagara', kn: 'ರಾಮನಗರ', lat: 12.7236, lng: 77.2804, zone: 'Southern Dry' },
  { id: 'chikkaballapur', en: 'Chikkaballapura', kn: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ', lat: 13.4355, lng: 77.7315, zone: 'Eastern Dry' },
  { id: 'bellary', en: 'Ballari', kn: 'ಬಳ್ಳಾರಿ', lat: 15.1394, lng: 76.9214, zone: 'Northern Dry' },
  { id: 'koppal', en: 'Koppal', kn: 'ಕೊಪ್ಪಳ', lat: 15.3534, lng: 76.1554, zone: 'Northern Dry' },
  { id: 'gadag', en: 'Gadag', kn: 'ಗದಗ', lat: 15.4298, lng: 75.63, zone: 'Northern Dry' },
  { id: 'bagalkot', en: 'Bagalkot', kn: 'ಬಾಗಲಕೋಟೆ', lat: 16.1643, lng: 75.6946, zone: 'Northern Dry' },
  { id: 'vijayapura', en: 'Vijayapura', kn: 'ವಿಜಯಪುರ', lat: 16.8302, lng: 75.71, zone: 'Northern Dry' },
  { id: 'yadgir', en: 'Yadgir', kn: 'ಯಾದಗಿರಿ', lat: 16.7667, lng: 77.1333, zone: 'North-Eastern Dry' },
  { id: 'bidar', en: 'Bidar', kn: 'ಬೀದರ್', lat: 17.9102, lng: 77.5199, zone: 'North-Eastern Dry' },
  { id: 'uttara_kannada', en: 'Uttara Kannada (Sirsi)', kn: 'ಉತ್ತರ ಕನ್ನಡ (ಸಿರ್ಸಿ)', lat: 14.619, lng: 74.8453, zone: 'Coastal Zone' },
  { id: 'kodagu', en: 'Kodagu (Madikeri)', kn: 'ಕೊಡಗು (ಮಡಿಕೇರಿ)', lat: 12.4244, lng: 75.7382, zone: 'Hilly Zone' },
  { id: 'chamarajanagar', en: 'Chamarajanagara', kn: 'ಚಾಮರಾಜನಗರ', lat: 11.9261, lng: 76.9443, zone: 'Southern Dry' },
  { id: 'chitradurga', en: 'Chitradurga', kn: 'ಚಿತ್ರದುರ್ಗ', lat: 14.2263, lng: 76.398, zone: 'Central Dry' },
  { id: 'vijayanagara', en: 'Vijayanagara (Hospete)', kn: 'ವಿಜಯನಗರ (ಹೊಸಪೇಟೆ)', lat: 15.2689, lng: 76.3909, zone: 'Northern Dry' },
];

export const MANDIS: Mandi[] = [
  { id: 'yeshwanthpur', nameEn: 'Bangalore Yeshwanthpur APMC', nameKn: 'ಬೆಂಗಳೂರು ಯಶವಂತಪುರ ಎಪಿಎಂಸಿ', districtId: 'bangalore', lat: 13.0247, lng: 77.5458, priceModifier: 1.12, isSpecialized: 'State Mega Agricultural Hub', zone: 'Southern Dry' },
  { id: 'kolar', nameEn: 'Kolar APMC (Asia’s Largest Tomato Yard)', nameKn: 'ಕೋಲಾರ ಎಪಿಎಂಸಿ (ಏಷ್ಯಾದ ಅತಿ ದೊಡ್ಡ ಟೊಮೆಟೊ ಮಾರುಕಟ್ಟೆ)', districtId: 'kolar', lat: 13.1383, lng: 78.1304, priceModifier: 1.08, isSpecialized: 'Largest Tomato & Vegetable Trading', zone: 'Eastern Dry' },
  { id: 'byadgi', nameEn: 'Byadgi APMC (Red Chilli Capital)', nameKn: 'ಬ್ಯಾಡಗಿ ಎಪಿಎಂಸಿ (ಮೆಣಸಿನಕಾಯಿ ರಾಜಧಾನಿ)', districtId: 'haveri', lat: 14.6865, lng: 75.4984, priceModifier: 1.18, isSpecialized: 'World Famous Byadgi Chilli', zone: 'Northern Transition' },
  { id: 'shivamogga', nameEn: 'Shivamogga Arecanut APMC', nameKn: 'ಶಿವಮೊಗ್ಗ ಅಡಿಕೆ ಎಪಿಎಂಸಿ', districtId: 'shivamogga', lat: 13.9299, lng: 75.5681, priceModifier: 1.15, isSpecialized: 'Arecanut & Spice Capital', zone: 'Hilly Zone' },
  { id: 'hubballi', nameEn: 'Hubballi APMC Grain Market', nameKn: 'ಹುಬ್ಬಳ್ಳಿ ಎಪಿಎಂಸಿ ಧಾನ್ಯ ಮಾರುಕಟ್ಟೆ', districtId: 'hubballi', lat: 15.3647, lng: 75.124, priceModifier: 1.05, isSpecialized: 'Cotton & Foodgrains', zone: 'Northern Transition' },
  { id: 'kalaburagi', nameEn: 'Kalaburagi Tur Dal APMC', nameKn: 'ಕಲಬುರಗಿ ತೊಗರಿ ಬೇಳೆ ಎಪಿಎಂಸಿ', districtId: 'kalaburagi', lat: 17.3297, lng: 76.8343, priceModifier: 1.1, isSpecialized: 'Pulse & Tur Dal Capital', zone: 'North-Eastern Dry' },
  { id: 'mysuru', nameEn: 'Mysuru Bandipalya APMC', nameKn: 'ಮೈಸೂರು ಬಂಡಿಪಾಳ್ಯ ಎಪಿಎಂಸಿ', districtId: 'mysuru', lat: 12.2858, lng: 76.6294, priceModifier: 1.04, isSpecialized: 'Banana, Vegetables & Paddy', zone: 'Southern Transition' },
  { id: 'tumakuru', nameEn: 'Tumakuru APMC Yard', nameKn: 'ತುಮಕೂರು ಎಪಿಎಂಸಿ ಯಾರ್ಡ್', districtId: 'tumakuru', lat: 13.3379, lng: 77.1173, priceModifier: 1.02, isSpecialized: 'Ragi, Coconut & Oilseeds', zone: 'Central Dry' },
  { id: 'hassan', nameEn: 'Hassan APMC Potato & Spice Yard', nameKn: 'ಹಾಸನ ಎಪಿಎಂಸಿ ಆಲೂಗಡ್ಡೆ ಮಾರುಕಟ್ಟೆ', districtId: 'hassan', lat: 13.0068, lng: 76.1004, priceModifier: 1.03, isSpecialized: 'Potato & Coffee Aggregation', zone: 'Southern Transition' },
  { id: 'davanagere', nameEn: 'Davanagere APMC Grain & Cotton', nameKn: 'ದಾವಣಗೆರೆ ಎಪಿಎಂಸಿ ಧಾನ್ಯ ಮಾರುಕಟ್ಟೆ', districtId: 'davanagere', lat: 14.4644, lng: 75.9218, priceModifier: 1.04, isSpecialized: 'Paddy, Maize & Cotton', zone: 'Northern Transition' },
  { id: 'mangaluru', nameEn: 'Mangaluru Central APMC', nameKn: 'ಮಂಗಳೂರು ಕೃಷಿ ಮಾರುಕಟ್ಟೆ', districtId: 'mangaluru', lat: 12.9141, lng: 74.856, priceModifier: 1.14, isSpecialized: 'Coastal Cashew & Arecanut', zone: 'Coastal Zone' },
  { id: 'raichur', nameEn: 'Raichur Agricultural Produce Market', nameKn: 'ರಾಯಚೂರು ಕೃಷಿ ಉತ್ಪನ್ನ ಮಾರುಕಟ್ಟೆ', districtId: 'raichur', lat: 16.2076, lng: 77.3466, priceModifier: 1.01, isSpecialized: 'Paddy & Cotton', zone: 'North-Eastern Dry' },
  { id: 'belagavi', nameEn: 'Belagavi APMC Yard', nameKn: 'ಬೆಳಗಾವಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ', districtId: 'belagavi', lat: 15.8497, lng: 74.4977, priceModifier: 1.06, isSpecialized: 'Sugarcane & Vegetables', zone: 'Northern Transition' },
  { id: 'sirsi', nameEn: 'Sirsi Arecanut Spice APMC', nameKn: 'ಸಿರ್ಸಿ ಅಡಿಕೆ ಮಾರುಕಟ್ಟೆ', districtId: 'uttara_kannada', lat: 14.619, lng: 74.8453, priceModifier: 1.17, isSpecialized: 'Eshwari & Chali Arecanut', zone: 'Coastal Zone' },
  { id: 'mandya', nameEn: 'Mandya APMC & Vegetable Market', nameKn: 'ಮಂಡ್ಯ ಎಪಿಎಂಸಿ ಮತ್ತು ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ', districtId: 'mandya', lat: 12.5218, lng: 76.8956, priceModifier: 1.03, isSpecialized: 'Live Mandya Vegetables, Jaggery & Paddy', zone: 'Southern Dry' },
  { id: 'chitradurga', nameEn: 'Chitradurga APMC', nameKn: 'ಚಿತ್ರದುರ್ಗ ಎಪಿಎಂಸಿ', districtId: 'chitradurga', lat: 14.2263, lng: 76.398, priceModifier: 1.02, isSpecialized: 'Groundnut & Maize', zone: 'Central Dry' },
  { id: 'chikkaballapur', nameEn: 'Chikkaballapur Silk & Vegetable APMC', nameKn: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ ರೇಷ್ಮೆ ಮತ್ತು ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ', districtId: 'chikkaballapur', lat: 13.4355, lng: 77.7315, priceModifier: 1.07, isSpecialized: 'Silk Cocoons & Vegetables', zone: 'Eastern Dry' },
  { id: 'hospete', nameEn: 'Hospete (Vijayanagara) APMC', nameKn: 'ಹೊಸಪೇಟೆ ಎಪಿಎಂಸಿ', districtId: 'vijayanagara', lat: 15.2689, lng: 76.3909, priceModifier: 1.03, isSpecialized: 'Paddy & Banana', zone: 'Northern Dry' },
  { id: 'gadag', nameEn: 'Gadag Cotton & Pulse APMC', nameKn: 'ಗದಗ ಹತ್ತಿ ಮತ್ತು ಬೇಳೆ ಮಾರುಕಟ್ಟೆ', districtId: 'gadag', lat: 15.4298, lng: 75.63, priceModifier: 1.04, isSpecialized: 'Raw Cotton & Pulses', zone: 'Northern Dry' },
  { id: 'bagalkot', nameEn: 'Bagalkot APMC', nameKn: 'ಬಾಗಲಕೋಟೆ ಎಪಿಎಂಸಿ', districtId: 'bagalkot', lat: 16.1643, lng: 75.6946, priceModifier: 1.02, isSpecialized: 'Jowar, Maize & Groundnut', zone: 'Northern Dry' },
  { id: 'vijayapura', nameEn: 'Vijayapura Grape & Lemon APMC', nameKn: 'ವಿಜಯಪುರ ದ್ರಾಕ್ಷಿ ಮತ್ತು ನಿಂಬೆ ಮಾರುಕಟ್ಟೆ', districtId: 'vijayapura', lat: 16.8302, lng: 75.71, priceModifier: 1.08, isSpecialized: 'Tas-e-Ganesh Grapes & Lemons', zone: 'Northern Dry' },
  { id: 'bidar', nameEn: 'Bidar Pulse APMC', nameKn: 'ಬೀದರ್ ದ್ವಿದಳ ಧಾನ್ಯ ಮಾರುಕಟ್ಟೆ', districtId: 'bidar', lat: 17.9102, lng: 77.5199, priceModifier: 1.03, isSpecialized: 'Red Gram & Soyabean', zone: 'North-Eastern Dry' },
  { id: 'chikmagalur', nameEn: 'Chikkamagaluru Coffee & Spice APMC', nameKn: 'ಚಿಕ್ಕಮಗಳೂರು ಕಾಫಿ ಮತ್ತು ಮಸಾಲೆ ಮಾರುಕಟ್ಟೆ', districtId: 'chikmagalur', lat: 13.3153, lng: 75.7754, priceModifier: 1.13, isSpecialized: 'Arabica & Robusta Coffee', zone: 'Hilly Zone' },
];

export const VEHICLES: Vehicle[] = [
  { id: 'mini_truck', name: 'Mini Truck / Tata Ace (1.5 Ton)', en: 'Tata Ace Mini Truck (1.5T)', kn: 'ಟಾಟಾ ಏಸ್ ಮಿನಿ ಟ್ರಕ್ (1.5 ಟನ್)', capacityKg: 1500, ratePerKm: 18, costPerKm: 18, baseFare: 400 },
  { id: 'pickup', name: 'Bolero Pickup (2.5 Ton)', en: 'Bolero Pickup (2.5T)', kn: 'ಬೊಲೆರೊ ಪಿಕಪ್ (2.5 ಟನ್)', capacityKg: 2500, ratePerKm: 24, costPerKm: 24, baseFare: 600 },
  { id: 'medium_truck', name: 'Medium Eicher Truck (6 Ton)', en: 'Medium Truck (6T)', kn: 'ಮಧ್ಯಮ ಲಾರಿ (6 ಟನ್)', capacityKg: 6000, ratePerKm: 42, costPerKm: 42, baseFare: 1200 },
  { id: 'heavy_lorry', name: 'Heavy Lorry / Multi-Axle (15 Ton)', en: 'Heavy Lorry (15T)', kn: 'ಹೆವಿ ಲಾರಿ (15 ಟನ್)', capacityKg: 15000, ratePerKm: 75, costPerKm: 75, baseFare: 2500 },
];

export function calculateRoadDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightLine = R * c;
  const roadFactor = 1.28;
  return Math.round(straightLine * roadFactor);
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

export const INITIAL_BUYERS: BuyerProfile[] = [
  { id: 'b1', name: 'Nandini KMF Dairy & Agro Corp', type: 'Processor', location: 'Bengaluru', city: 'Bengaluru', rating: 4.9, crops: ['Maize', 'Ragi', 'Fodder'], phone: '+91 80 2553 6000', verified: true },
  { id: 'b2', name: 'HOPCOMS Wholesale Syndicate', type: 'Retail Chain', location: 'Mysuru', city: 'Mysuru & Mandya', rating: 4.8, crops: ['Tomato', 'Onion', 'Banana'], phone: '+91 821 244 5100', verified: true },
  { id: 'b3', name: 'Karnataka FPO Federation Bulk Exporters', type: 'FPO Collective', location: 'Hubballi', city: 'Hubballi', rating: 4.9, crops: ['Byadgi Chilli', 'Tur Dal', 'Cotton'], phone: '+91 836 225 4490', verified: true },
  { id: 'b4', name: 'Sahakari Spice & Agro Traders', type: 'Exporter', location: 'Shivamogga', city: 'Shivamogga', rating: 4.7, crops: ['Arecanut', 'Coffee Robusta', 'Pepper'], phone: '+91 8182 271 800', verified: true },
];

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'fruits_portal',
    titleEn: 'FRUITS Portal (Farmer Registration & ID)',
    titleKn: 'ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್ (ರೈತ ನೋಂದಣಿ ಮತ್ತು ವಿಶಿಷ್ಟ ಐಡಿ)',
    department: 'Govt of Karnataka - E-Governance & Agriculture',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Mandatory Single-Window ID (FID)',
    benefit: 'Single-window registration linking Aadhaar, RTC Pahani, bank account and caste certificate for automatic subsidy disbursement.',
    descriptionEn: 'Mandatory single-window registration to obtain a unique FRUITS ID (FID). Required for almost all state agricultural, horticultural, and dairy subsidies.',
    descriptionKn: 'ರಾಜ್ಯದ ಎಲ್ಲಾ ಕೃಷಿ, ತೋಟಗಾರಿಕೆ ಮತ್ತು ಹೈನುಗಾರಿಕೆ ಸಹಾಯಧನ ಪಡೆಯಲು ಕಡ್ಡಾಯವಾದ ಫ್ರೂಟ್ಸ್ ಐಡಿ (FID) ನೋಂದಣಿ.',
    eligibilityEn: 'All resident landholding farmers and tenant cultivators in Karnataka.',
    eligibilityKn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಜಮೀನು ಹೊಂದಿರುವ ಅಥವಾ ಕೃಷಿ ಮಾಡುವ ಎಲ್ಲಾ ರೈತರು.',
    eligibility: 'Karnataka resident farmers with valid land records or cultivator status.',
    officialUrl: 'https://fruits.karnataka.gov.in',
    documents: ['Aadhaar Card', 'RTC (Pahani)', 'Bank Passbook', 'Caste Certificate'],
    deadline: '2026-12-31',
    category: 'subsidy',
  },
  {
    id: 'krishi_bhagya',
    titleEn: 'Krishi Bhagya (Farm Pond & Micro-Irrigation)',
    titleKn: 'ಕೃಷಿ ಭಾಗ್ಯ (ಕೃಷಿ ಹೊಂಡ ಮತ್ತು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ)',
    department: 'Karnataka Agriculture Dept',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: '80% to 90% Subsidy (Up to Rs. 2.5 Lakhs)',
    benefit: '80% subsidy for General category and 90% subsidy for SC/ST farmers on farm ponds, polythene lining, diesel/solar pump sets, and bunds.',
    descriptionEn: 'Financial assistance for constructing farm ponds, polyethylene lining, solar irrigation pumps, and drip/sprinkler systems in dryland rainfed districts.',
    descriptionKn: 'ಒಣ ಭೂಮಿ ರೈತರಿಗೆ ಕೃಷಿ ಹೊಂಡ ನಿರ್ಮಾಣ, ಪಾಲಿಥಿನ್ ಲೈನಿಂಗ್, ಸೋಲಾರ್ ಪಂಪ್‌ಸೆಟ್ ಮತ್ತು ಹನಿ ನೀರಾವರಿಗೆ ಶೇ.80-90 ರವರೆಗೆ ಸಹಾಯಧನ.',
    eligibilityEn: 'All Karnataka farmers with land holdings, enhanced 90% subsidy for SC/ST farmers.',
    eligibilityKn: 'ಜಮೀನು ಹೊಂದಿರುವ ಎಲ್ಲಾ ಕರ್ನಾಟಕದ ರೈತರು, ಎಸ್‌ಸಿ/ಎಸ್‌ಟಿ ರೈತರಿಗೆ ಶೇ.90 ರವರೆಗೆ ಸಹಾಯಧನ.',
    eligibility: 'Dryland farmers in Karnataka with FRUITS ID and minimum 1 acre cultivable land.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS FID', 'Aadhaar Card', 'RTC (Pahani)', 'RD Caste Certificate'],
    deadline: '2026-06-30',
    category: 'irrigation',
  },
  {
    id: 'raitha_vidya_nidhi',
    titleEn: 'Chief Minister Raitha Vidya Nidhi (SSP Scholarship)',
    titleKn: 'ಮುಖ್ಯಮಂತ್ರಿ ರೈತ ವಿದ್ಯಾ ನಿಧಿ (ವಿದ್ಯಾರ್ಥಿವೇತನ)',
    department: 'Karnataka Dept of Agriculture & Social Welfare',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Rs. 2,000 to Rs. 11,000 / Year',
    benefit: 'Annual education scholarship for children of farmers pursuing PUC, ITI, Diploma, Degree, and PG courses. Female students receive higher slab amounts.',
    descriptionEn: 'Direct Benefit Transfer (DBT) educational scholarship for children of farmers across Karnataka enrolled in higher education.',
    descriptionKn: 'ರೈತರ ಮಕ್ಕಳ ಉನ್ನತ ಶಿಕ್ಷಣಕ್ಕಾಗಿ (ಪಿಯುಸಿ, ಐಟಿಐ, ಡಿಪ್ಲೋಮಾ, ಪದವಿ, ಸ್ನಾತಕೋತ್ತರ) ವಾರ್ಷಿಕ ರೂ. 2,000 ರಿಂದ 11,000 ವಿದ್ಯಾರ್ಥಿವೇತನ.',
    eligibilityEn: 'Children of registered Karnataka farmers enrolled in recognized academic courses.',
    eligibilityKn: 'ಮಾನ್ಯತೆ ಪಡೆದ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗಳಲ್ಲಿ ಕಲಿಯುತ್ತಿರುವ ರೈತರ ಮಕ್ಕಳು.',
    eligibility: 'Student whose parent is a registered Karnataka farmer on FRUITS portal.',
    officialUrl: 'https://ssp.postmatric.karnataka.gov.in',
    documents: ['FRUITS ID', 'Student Bonafide Certificate', 'Aadhaar Card', 'Bank Passbook'],
    deadline: '2026-10-31',
    category: 'income',
  },
  {
    id: 'pm_kisan_portal',
    titleEn: 'PM-KISAN Samman Nidhi Portal',
    titleKn: 'ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ ಪೋರ್ಟಲ್',
    department: 'Ministry of Agriculture & Farmers Welfare, Govt of India',
    sponsor: 'Central Govt',
    subsidyAmount: 'Rs. 6,000 / Year (3 Installments)',
    benefit: 'Direct income support of ₹6,000 per year transferred in three equal installments of ₹2,000 directly to Aadhaar-seeded bank accounts.',
    descriptionEn: 'Central government portal for direct income support registration, e-KYC updates, and checking installment payment status.',
    descriptionKn: 'ರೈತರಿಗೆ ವಾರ್ಷಿಕ ರೂ. 6,000 ನೇರ ಆದಾಯ ಬೆಂಬಲ ಹಾಗೂ ಇ-ಕೆವೈಸಿ (e-KYC) ನವೀಕರಣ.',
    eligibilityEn: 'All landholding farmer families in India meeting scheme guidelines.',
    eligibilityKn: 'ಭಾರತದಲ್ಲಿ ಕೃಷಿ ಜಮೀನು ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತ ಕುಟುಂಬಗಳು.',
    eligibility: 'Landholding farmers with Aadhaar-seeded bank accounts.',
    officialUrl: 'https://pmkisan.gov.in',
    documents: ['Aadhaar Card', 'Land Ownership Records', 'Bank Passbook', 'Mobile Number'],
    deadline: '2026-12-31',
    category: 'income',
  },
  {
    id: 'samrakshane_crop_insurance',
    titleEn: 'Samrakshane Portal (PMFBY Crop Insurance)',
    titleKn: 'ಸಂರಕ್ಷಣೆ ಪೋರ್ಟಲ್ (ಪ್ರಧಾನಮಂತ್ರಿ ಬೆಳೆ ವಿಮೆ)',
    department: 'Karnataka Dept of Agriculture & Insurance Board',
    sponsor: 'Central + State Govt',
    subsidyAmount: '98% Premium Subsidy (Nominal 1.5% to 2% Farmer Share)',
    benefit: 'Full sum-insured crop loss protection against deficit rainfall, floods, unseasonal cyclones, and post-harvest damages.',
    descriptionEn: 'Karnataka dedicated portal for crop insurance under PMFBY (Pradhan Mantri Fasal Bima Yojana) and weather-based crop insurance.',
    descriptionKn: 'ಅಕಾಲಿಕ ಮಳೆ, ಪ್ರವಾಹ ಹಾಗೂ ಅನಾವೃಷ್ಟಿಯಿಂದಾಗುವ ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ಸಂಪೂರ್ಣ ವಿಮೆ ರಕ್ಷಣೆ.',
    eligibilityEn: 'All owner and tenant farmers growing notified crops in Karnataka.',
    eligibilityKn: 'ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯುವ ಎಲ್ಲಾ ಸ್ವಂತ ಮತ್ತು ಗುತ್ತಿಗೆ ರೈತರು.',
    eligibility: 'Farmers cultivating notified crops with valid sowing certificate.',
    officialUrl: 'https://samrakshane.karnataka.gov.in',
    documents: ['FRUITS ID', 'RTC Pahani', 'Sowing Certificate', 'Bank Passbook'],
    deadline: '2026-07-31',
    category: 'insurance',
  },
  {
    id: 'bhoomi_land_records',
    titleEn: 'Bhoomi Portal (RTC & Land Records)',
    titleKn: 'ಭೂಮಿ ಪೋರ್ಟಲ್ (ಆರ್‌ಟಿಸಿ ಮತ್ತು ಜಮೀನು ದಾಖಲೆಗಳು)',
    department: 'Karnataka Revenue Department',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Instant Digital RTC (Pahani) & Mutation',
    benefit: 'Instant online access to land ownership records, survey maps, mutation status, and crop records linked directly to your FRUITS ID.',
    descriptionEn: 'Used to verify and download land ownership records (RTC / Pahani), which are linked directly to your FRUITS ID.',
    descriptionKn: 'ರೈತರು ತಮ್ಮ ಜಮೀನಿನ ಆರ್‌ಟಿಸಿ (RTC / Pahani), ಮ್ಯುಟೇಶನ್ ಮತ್ತು ಭೂ ದಾಖಲೆಗಳನ್ನು ಪಡೆಯಲು ಅಧಿಕೃತ ಪೋರ್ಟಲ್.',
    eligibilityEn: 'All landowners in Karnataka.',
    eligibilityKn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಜಮೀನು ಹೊಂದಿರುವ ಎಲ್ಲಾ ಭೂಮಾಲೀಕರು.',
    eligibility: 'Land survey number owner in Karnataka.',
    officialUrl: 'https://landrecords.karnataka.gov.in',
    documents: ['Survey Number', 'Owner Name / Mobile OTP'],
    deadline: '2026-12-31',
    category: 'subsidy',
  },
  {
    id: 'krishi_yantrikarana',
    titleEn: 'Krishi Yantrikarana (Farm Machinery Subsidy)',
    titleKn: 'ಕೃಷಿ ಯಂತ್ರಧಾರೆ ಮತ್ತು ಯಂತ್ರೋಪಕರಣ ಸಹಾಯಧನ',
    department: 'Karnataka Dept of Agriculture',
    sponsor: 'Govt of Karnataka & Center',
    subsidyAmount: '50% to 90% Subsidy on Tractors & Machinery',
    benefit: 'Up to 50% subsidy for General farmers and up to 90% subsidy under SCP/TSP for SC/ST farmers on tractors, power tillers, rotavators, and harvesters.',
    descriptionEn: 'Financial subsidy for purchasing modern farm machinery, power tillers, sprayers, and custom hiring center equipment.',
    descriptionKn: 'ಟ್ರ್ಯಾಕ್ಟರ್, ಪವರ್ ಟಿಲ್ಲರ್, ಸ್ಪ್ರೇಯರ್ ಮತ್ತು ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳಿಗೆ ಶೇ.50 ರಿಂದ 90 ರವರೆಗೆ ಸಹಾಯಧನ.',
    eligibilityEn: 'Karnataka farmers with landholding; special priority for small/marginal & SC/ST farmers.',
    eligibilityKn: 'ಕರ್ನಾಟಕದ ರೈತರು; ಸಣ್ಣ/ಅತಿ ಸಣ್ಣ ಹಾಗೂ ಎಸ್‌ಸಿ/ಎಸ್‌ಟಿ ರೈತರಿಗೆ ಆದ್ಯತೆ.',
    eligibility: 'FRUITS registered farmers with valid land records.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS ID', 'Aadhaar Card', 'Quotation from Authorized Dealer', 'Caste Certificate'],
    deadline: '2026-08-31',
    category: 'subsidy',
  },
  {
    id: 'pmksy_micro_irrigation',
    titleEn: 'PMKSY Micro-Irrigation (Drip & Sprinkler)',
    titleKn: 'ಪ್ರಧಾನಮಂತ್ರಿ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ (ಹನಿ ನೀರಾವರಿ)',
    department: 'Karnataka Horticulture & Agriculture Dept',
    sponsor: 'Central + State Govt',
    subsidyAmount: '75% to 90% Subsidy on Drip & Sprinkler Sets',
    benefit: '75% to 90% financial subsidy for installing water-saving drip irrigation and sprinkler systems across horticultural and agricultural crops.',
    descriptionEn: 'Subsidies for installing water-saving drip and sprinkler irrigation systems to conserve groundwater and boost yields.',
    descriptionKn: 'ನೀರಿನ ಉಳಿತಾಯ ಹಾಗೂ ಉತ್ತಮ ಇಳುವರಿಗಾಗಿ ಹನಿ ನೀರಾವರಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಘಟಕಗಳಿಗೆ ಶೇ.75-90 ಸಹಾಯಧನ.',
    eligibilityEn: 'All Karnataka farmers with reliable water source (borewell/well) and land holding.',
    eligibilityKn: 'ನೀರಿನ ಮೂಲ ಮತ್ತು ಜಮೀನು ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತರು.',
    eligibility: 'Landholding farmers with water source and FRUITS ID.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS ID', 'RTC Pahani', 'Water Source Certificate', 'Aadhaar Card'],
    deadline: '2026-09-30',
    category: 'irrigation',
  },
  {
    id: 'scp_tsp_subplan',
    titleEn: 'Special Component Plan (SCP) & Tribal Sub-Plan (TSP)',
    titleKn: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಉಪಯೋಜನೆ (SCP / TSP)',
    department: 'Social Welfare & Agriculture Dept, Karnataka',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Dedicated Budget Allocations & 90% Input Subsidies',
    benefit: 'Special budgetary allocation for SC/ST farmers covering borewells, pump sets, certified seeds, organic inputs, and farm ponds at heavily subsidized rates.',
    descriptionEn: 'Dedicated budget allocations for SC/ST farmers covering borewells, pump sets, seeds, and agricultural inputs at heavily subsidized rates.',
    descriptionKn: 'ಎಸ್‌ಸಿ/ಎಸ್‌ಟಿ ರೈತರಿಗೆ ಬೋರ್‌ವೆಲ್, ಪಂಪ್‌ಸೆಟ್, ಬೀಜ ಹಾಗೂ ಕೃಷಿ ಒಳಹರಿವುಗಳಿಗೆ ವಿಶೇಷ ಅನುದಾನ ಮತ್ತು ಸಹಾಯಧನ.',
    eligibilityEn: 'Farmers belonging to Scheduled Castes (SC) and Scheduled Tribes (ST) in Karnataka.',
    eligibilityKn: 'ಕರ್ನಾಟಕದ ಪರಿಶಿಷ್ಟ ಜಾತಿ ಮತ್ತು ಪರಿಶಿಷ್ಟ ಪಂಗಡದ ರೈತರು.',
    eligibility: 'Valid RD-number Caste Certificate linked to FRUITS ID.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS ID', 'Nadakacheri RD Caste Certificate', 'RTC Pahani', 'Aadhaar'],
    deadline: '2026-12-31',
    category: 'subsidy',
  },
  {
    id: 'nadakacheri_portal',
    titleEn: 'Nadakacheri Atalji Janasnehi Kendra (Caste/Income)',
    titleKn: 'ನಾಡಕಚೇರಿ (ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ)',
    department: 'Karnataka Revenue Department',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Official RD Certificate for Scheme Category Benefits',
    benefit: 'Instant online application and issuance of RD-number Caste and Income certificates required for claiming SC/ST and category-based agricultural subsidies.',
    descriptionEn: 'Used to obtain verified RD-number caste and income certificates essential for availing enhanced category-based agricultural subsidies.',
    descriptionKn: 'ರೈತರಿಗೆ ಸಹಾಯಧನ ಪಡೆಯಲು ಅಗತ್ಯವಿರುವ ಅಧಿಕೃತ ಆರ್‌ಡಿ ಸಂಖ್ಯೆಯ ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರಗಳಿಗಾಗಿ ನಾಡಕಚೇರಿ ಪೋರ್ಟಲ್.',
    eligibilityEn: 'Residents of Karnataka.',
    eligibilityKn: 'ಕರ್ನಾಟಕದ ನಿವಾಸಿಗಳು.',
    eligibility: 'Residents with valid address and identity proof.',
    officialUrl: 'https://nadakacheri.karnataka.gov.in',
    documents: ['Aadhaar Card', 'School Transfer Certificate', 'Parent ID'],
    deadline: '2026-12-31',
    category: 'subsidy',
  },
  {
    id: 'raitha_sanjeevani',
    titleEn: 'Raitha Sanjeevani Farmer Accident Insurance',
    titleKn: 'ರೈತ ಸಂಜೀವಿನಿ (ರೈತ ಅಪಘಾತ ವಿಮಾ ಯೋಜನೆ)',
    department: 'Karnataka State Agriculture Dept',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Up to Rs. 10 Lakhs Accident Insurance Cover',
    benefit: 'Financial compensation up to ₹10 Lakhs in case of accidental death or permanent disability while farming or operating agricultural machinery.',
    descriptionEn: 'Accidental insurance coverage for registered farmers in Karnataka against farm mishaps, snake bites, and machinery accidents.',
    descriptionKn: 'ಕೃಷಿ ಚಟುವಟಿಕೆಗಳ ಸಮಯದಲ್ಲಿ ಸಂಭವಿಸುವ ಅಪಘಾತಗಳಿಂದ ಸಾವಿಗೀಡಾದ ಅಥವಾ ಅಂಗವೈಕಲ್ಯಕ್ಕೊಳಗಾದ ರೈತರಿಗೆ ರೂ. 10 ಲಕ್ಷದವರೆಗೆ ವಿಮಾ ಪರಿಹಾರ.',
    eligibilityEn: 'All registered farmers and farm family members in Karnataka.',
    eligibilityKn: 'ನೋಂದಾಯಿತ ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ರೈತರು.',
    eligibility: 'FRUITS registered farmers aged 18 to 70 years.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS ID', 'Aadhaar Card', 'Police FIR / Hospital Panchnama in case of accident'],
    deadline: '2026-12-31',
    category: 'insurance',
  },
  {
    id: 'raitha_siri_millet',
    titleEn: 'Raitha Siri Millet Incentive & Green Residue Subsidy',
    titleKn: 'ರೈತ ಸಿರಿ ಸಿರಿಧಾನ್ಯ ಪ್ರೋತ್ಸಾಹಧನ ಮತ್ತು ಹಸಿರು ತ್ಯಾಜ್ಯ ಸಹಾಯಧನ',
    department: 'Karnataka State Agriculture Dept',
    sponsor: 'Govt of Karnataka',
    subsidyAmount: 'Rs. 10,000 / Hectare Millet Grant + Residue Support',
    benefit: 'Direct DBT grant of ₹10,000 per hectare for organic millet growers (Ragi, Navane, Sajje) plus in-situ stubble management decomposer kits.',
    descriptionEn: 'Incentives for millet cultivation and zero-burn crop residue composting to promote sustainable organic farming across Karnataka.',
    descriptionKn: 'ರಾಗಿ, ನವಣೆ ಸಿರಿಧಾನ್ಯ ಬೆಳೆಗಾರರಿಗೆ ಹೆಕ್ಟೇರಿಗೆ ರೂ. 10,000 ಪ್ರೋತ್ಸಾಹಧನ ಹಾಗೂ ಸುಸ್ಥಿರ ಬೆಳೆ ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆಗೆ ಸಹಾಯ.',
    eligibilityEn: 'Karnataka farmers cultivating millets or practicing eco-friendly crop residue composting.',
    eligibilityKn: 'ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ಹಾಗೂ ಪರಿಸರ ಸ್ನೇಹಿ ಕೃಷಿ ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ ಮಾಡುವ ರೈತರು.',
    eligibility: 'FRUITS registered farmers growing minor millets.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    documents: ['FRUITS FID', 'RTC Crop Survey', 'Aadhaar Card', 'Eco-Log Receipt'],
    deadline: '2026-12-31',
    category: 'subsidy',
  },
];

export const CROP_DISEASES: CropDisease[] = [
  {
    id: 'tomato_blight',
    cropId: 'tomato',
    crop: 'Tomato',
    name: 'Early & Late Blight (ಟೊಮೆಟೊ ಎಲೆ ಸುಡುವ ರೋಗ)',
    nameEn: 'Early & Late Blight (Phytophthora / Alternaria)',
    nameKn: 'ಟೊಮೆಟೊ ಎಲೆ ಸುಡುವ ರೋಗ (ಬ್ಲೈಟ್)',
    pathogen: 'Alternaria solani / Phytophthora infestans',
    severity: 'high',
    symptoms: [
      'Dark concentric target-board spots on older lower leaves',
      'Yellow chlorotic halo spreading around necrotic lesions',
      'Rapid defoliation and dark fruit rot during humid mornings',
    ],
    symptomsEn: 'Dark water-soaked spots on leaves with concentric rings, rapid defoliation and fruit rot during humid weather.',
    symptomsKn: 'ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ವೃತ್ತಾಕಾರದ ಕಲೆಗಳು, ತೇವಾಂಶ ಹೆಚ್ಚಿರುವಾಗ ಎಲೆ ಒಣಗಿ ಉದುರುವುದು.',
    organicRemedy: 'Spray Trichoderma viride (5 g/L) + Neem oil 1500 ppm (3 ml/L) every 7 days.',
    chemicalRemedy: 'Spray Mancozeb 75% WP @ 2.5g/L or Metalaxyl MZ @ 2g/L. Avoid overhead sprinkler irrigation.',
    cureEn: 'Spray Mancozeb 75% WP @ 2.5g/lit or Metalaxyl MZ @ 2g/lit. Avoid overhead sprinkler irrigation.',
    cureKn: 'ಮ್ಯಾಂಕೊಜೆಬ್ 75% ಡಬ್ಲ್ಯೂಪಿ 2.5 ಗ್ರಾಂ/ಲೀಟರ್ ಅಥವಾ ಮೆಟಲಾಕ್ಸಿಲ್ ಸಿಂಪಡಿಸಿ.',
    prevention: 'Use certified resistant F1 seeds, practice crop rotation with ragi/maize, and maintain proper spacing.',
    preventEn: 'Use certified resistant F1 seeds, practice crop rotation with ragi/maize, and ensure proper plant spacing.',
    preventKn: 'ಪ್ರತಿರೋಧಕ ತಳಿಗಳ ಬಳಕೆ, ರಾಗಿ/ಮೆಕ್ಕೆಜೋಳದೊಂದಿಗೆ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.',
  },
  {
    id: 'onion_purple_blotch',
    cropId: 'onion',
    crop: 'Onion',
    name: 'Purple Blotch & Stemphylium Blight (ಈರುಳ್ಳಿ ನೇರಳೆ ಮಚ್ಚೆ ರೋಗ)',
    nameEn: 'Purple Blotch & Stemphylium Blight',
    nameKn: 'ಈರುಳ್ಳಿ ನೇರಳೆ ಮಚ್ಚೆ ರೋಗ',
    pathogen: 'Alternaria porri',
    severity: 'medium',
    symptoms: [
      'Small sunken whitish lesions on leaves turning brownish-purple',
      'Yellowish concentric halos with tip die-back',
      'Shriveling of developing onion bulbs',
    ],
    symptomsEn: 'Small sunken whitish lesions on leaves turning brownish-purple with yellow halos, causing bulb shriveling.',
    symptomsKn: 'ಎಲೆಗಳ ಮೇಲೆ ಸಣ್ಣ ಬಿಳಿ ಕಲೆಗಳು ನಂತರ ನೇರಳೆ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಒಣಗುವುದು.',
    organicRemedy: 'Treat bulbs with Trichoderma viride @ 4g/kg and spray Pseudomonas fluorescens (5g/L).',
    chemicalRemedy: 'Spray Propiconazole 25% EC @ 1ml/L or Difenoconazole @ 1ml/L combined with surfactant.',
    cureEn: 'Propiconazole 25% EC @ 1ml/lit or Difenoconazole @ 1ml/lit combined with sticker.',
    cureKn: 'ಪ್ರೊಪಿಕೊನಜೋಲ್ 25% ಇಸಿ 1 ಮಿಲಿ/ಲೀಟರ್ ಅಥವಾ ಡೈಫೆನ್ಕೊನಜೋಲ್ ಸಿಂಪಡಿಸಿ.',
    prevention: 'Treat bulbs with Trichoderma viride before sowing and avoid excess nitrogen application.',
    preventEn: 'Treat bulbs with Trichoderma viride before sowing; avoid excess nitrogen fertilizer.',
    preventKn: 'ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಟ್ರೈಕೋಡರ್ಮಾದಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ.',
  },
  {
    id: 'ragi_blast',
    cropId: 'ragi',
    crop: 'Ragi',
    name: 'Ragi Finger Millet Blast (ರಾಗಿ ಬೆಂಕಿ ರೋಗ)',
    nameEn: 'Ragi Finger Millet Blast (Pyricularia oryzae)',
    nameKn: 'ರಾಗಿ ಬೆಳೆ ಬ್ಲಾಸ್ಟ್ (ಕುತ್ತಿಗೆ ಕೊಳೆ) ರೋಗ',
    pathogen: 'Pyricularia grisea',
    severity: 'high',
    symptoms: [
      'Spindle-shaped lesions with grey center and dark brown margins',
      'Neck node blackening causing earhead snapping and sterile grains',
    ],
    symptomsEn: 'Spindle-shaped spots on leaves with grey centers and brown margins; neck infection causes earhead snapping.',
    symptomsKn: 'ಎಲೆಗಳ ಮೇಲೆ ಕದಿರು ಆಕಾರದ ಕಲೆಗಳು; ಕುತ್ತಿಗೆ ಕೊಳೆತು ತೆನೆ ಮುರಿಯುವುದು.',
    organicRemedy: 'Seed treatment with Pseudomonas fluorescens (10g/kg) + Panchagavya 3% foliar spray.',
    chemicalRemedy: 'Tricyclazole 75% WP @ 0.6g/L or Carbendazim 50% WP @ 1g/L at boot leaf stage.',
    cureEn: 'Tricyclazole 75% WP @ 0.6g/lit or Carbendazim @ 1g/lit at boot leaf stage.',
    cureKn: 'ಟ್ರೈಸೈಕ್ಲಜೋಲ್ 75% ಡಬ್ಲ್ಯೂಪಿ 0.6 ಗ್ರಾಂ/ಲೀಟರ್ ಅಥವಾ ಕಾರ್ಬೆಂಡಾಜಿಮ್ ಸಿಂಪಡಿಸಿ.',
    prevention: 'Use resistant GPU-28 / GPU-48 varieties and ensure balanced potash nutrition.',
    preventEn: 'Seed treatment with Pseudomonas fluorescens and timely sowing.',
    preventKn: 'ಸೂಡೊಮೊನಾಸ್ ನಿಂದ ಬೀಜೋಪಚಾರ ಮತ್ತು ಸಮಯಕ್ಕೆ ಬಿತ್ತನೆ.',
  },
  {
    id: 'arecanut_koleroga',
    cropId: 'arecanut',
    crop: 'Arecanut (Supari)',
    name: 'Koleroga / Mahali Fruit Rot (ಅಡಿಕೆ ಕೊಳೆರೋಗ)',
    nameEn: 'Arecanut Koleroga (Mahali Fruit Rot)',
    nameKn: 'ಅಡಿಕೆ ಕೊಳೆರೋಗ (ಮಹಾಳಿ)',
    pathogen: 'Phytophthora meadii',
    severity: 'high',
    symptoms: [
      'Dark green water-soaked lesions at the base of tender areca nuts',
      'White mycelial mat growth and heavy nut dropping during monsoon',
    ],
    symptomsEn: 'Water-soaked dark lesions near calyx leading to severe nut drop.',
    symptomsKn: 'ಹಸಿ ಅಡಿಕೆ ಕಾಯಿಗಳ ತೊಟ್ಟಿನ ಬಳಿ ಕಪ್ಪು ಕಲೆ ಬಂದು ಕಾಯಿ ಉದುರುವುದು.',
    organicRemedy: 'Tie polythene covers over bunches before monsoon and apply Trichoderma enriched compost.',
    chemicalRemedy: 'Prophylactic spray of 1% Bordeaux mixture on bunches at 40-day intervals.',
    cureEn: 'Spray 1% Bordeaux mixture thoroughly over developing bunches.',
    cureKn: 'ಶೇ.1ರ ಬೋರ್ಡೋ ದ್ರಾವಣವನ್ನು ಗೊಂಚಲುಗಳಿಗೆ ಸಿಂಪಡಿಸಿ.',
    prevention: 'Clear fallen infected nuts, ensure orchard drainage, and pre-monsoon phytosanitation.',
    preventEn: 'Pre-monsoon crown cleaning and timely Bordeaux spray.',
    preventKn: 'ಮಳೆಗಾಲದ ಪೂರ್ವದಲ್ಲೇ ತೋಟ ಸ್ವಚ್ಛಗೊಳಿಸಿ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.',
  },
];

export const CROP_SEASONS = [
  { id: 'kharif', nameEn: 'Kharif (Monsoon Season - June to October)', nameKn: 'ಖಾರಿಫ್ (ಮುಂಗಾರು ಮಳೆ ಹಂಗಾಮು - ಜೂನ್ ನಿಂದ ಅಕ್ಟೋಬರ್)' },
  { id: 'rabi', nameEn: 'Rabi (Winter Season - November to February)', nameKn: 'ರಬಿ (ಹಿಂಗಾರು ಹಂಗಾಮು - ನವೆಂಬರ್ ನಿಂದ ಫೆಬ್ರವರಿ)' },
  { id: 'zaid', nameEn: 'Zaid (Summer Season - March to May)', nameKn: 'ಜೈದ್ (ಬೇಸಿಗೆ ಹಂಗಾಮು - ಮಾರ್ಚ್ ನಿಂದ ಮೇ)' },
];

export const KARNATAKA_FPOS: FPOOrganization[] = [
  {
    id: 'fpo1',
    districtId: 'kolar',
    promoter: 'NABARD',
    registrationNumber: 'KA-FPO-KLR-2019-104',
    talukEn: 'Kolar Taluk',
    talukKn: 'ಕೋಲಾರ ತಾಲೂಕು',
    establishedYear: 2019,
    name: 'Kolar Organic Tomato Growers FPO',
    nameEn: 'Kolar Organic Tomato & Vegetable Growers FPC',
    nameKn: 'ಕೋಲಾರ ಸಾವಯವ ಟೊಮೆಟೊ ಬೆಳೆಗಾರರ ಎಫ್‌ಪಿಒ',
    district: 'Kolar',
    memberCount: 1250,
    members: 1250,
    capacityPerMonthMT: 420,
    primaryCropsEn: ['Tomato', 'Potato', 'Mango'],
    primaryCropsKn: ['ಟೊಮೆಟೊ', 'ಆಲೂಗಡ್ಡೆ', 'ಮಾವು'],
    giTaggedCrops: [],
    certifications: ['FSSAI Certified', 'GlobalG.A.P Ready', 'APEDA Exporter'],
    contactPerson: 'Sri. Muniswamy Gowda',
    leadContact: 'Sri. Muniswamy Gowda',
    contactRole: 'FPO CEO',
    address: 'APMC Link Road, Vemgal Cross, Kolar 563101',
    contactPhone: '+91 98450 12345',
    phone: '+91 98450 12345',
    specialty: 'Cold Storage & Export Grade Tomatoes',
    activeLots: [
      { cropNameEn: 'Hybrid Grade-A Tomato', cropNameKn: 'ಹೈಬ್ರಿಡ್ ಗ್ರೇಡ್-ಎ ಟೊಮೆಟೊ', grade: 'Grade A Crate Packed', offeringPricePerKg: 35, quantityMT: 18, harvestWindow: 'Ready for Dispatch' },
      { cropNameEn: 'Kolar Totapuri Mango', cropNameKn: 'ಕೋಲಾರ ತೋತಾಪುರಿ ಮಾವು', grade: 'Pulp Processing Grade', offeringPricePerKg: 58, quantityMT: 12, harvestWindow: 'Next 5 Days' },
    ],
  },
  {
    id: 'fpo2',
    districtId: 'haveri',
    promoter: 'SFAC',
    registrationNumber: 'KA-FPO-HVR-2018-088',
    talukEn: 'Byadgi Taluk',
    talukKn: 'ಬ್ಯಾಡಗಿ ತಾಲೂಕು',
    establishedYear: 2018,
    name: 'Byadgi Chilli Farmers Producer Co.',
    nameEn: 'Byadgi GI Chilli & Spice Farmers Producer Co.',
    nameKn: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ ರೈತ ಉತ್ಪಾದಕ ಕಂಪನಿ',
    district: 'Haveri',
    memberCount: 2100,
    members: 2100,
    capacityPerMonthMT: 310,
    primaryCropsEn: ['Byadgi Chilli', 'Maize', 'Cotton'],
    primaryCropsKn: ['ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ', 'ಮೆಕ್ಕೆಜೋಳ', 'ಹತ್ತಿ'],
    giTaggedCrops: ['Byadgi Chilli (GI-2011)'],
    certifications: ['GI Authorized User', 'Spices Board Registered', 'Zero Aflatoxin Tested'],
    contactPerson: 'Sri. Basavaraj Patil',
    leadContact: 'Sri. Basavaraj Patil',
    contactRole: 'Managing Director',
    address: 'Plot 24, Byadgi Chilli Market Yard, Haveri 581106',
    contactPhone: '+91 94481 67890',
    phone: '+91 94481 67890',
    specialty: 'Byadgi Kaddi Chilli & Spices Grading',
    activeLots: [
      { cropNameEn: 'Byadgi Kaddi Chilli', cropNameKn: 'ಬ್ಯಾಡಗಿ ಕಡ್ಡಿ ಮೆಣಸಿನಕಾಯಿ', grade: 'GI Grade 1 (Sun Dried)', offeringPricePerKg: 435, quantityMT: 9, harvestWindow: 'Cold-Stored Lot' },
      { cropNameEn: 'Byadgi Dabbi Chilli', cropNameKn: 'ಬ್ಯಾಡಗಿ ಡಬ್ಬಿ ಮೆಣಸಿನಕಾಯಿ', grade: 'High Color Value', offeringPricePerKg: 460, quantityMT: 6, harvestWindow: 'Ready for Dispatch' },
    ],
  },
  {
    id: 'fpo3',
    districtId: 'shivamogga',
    promoter: 'NCDC',
    registrationNumber: 'KA-FPO-SMG-2016-041',
    talukEn: 'Sagara / Thirthahalli',
    talukKn: 'ಸಾಗರ / ತೀರ್ಥಹಳ್ಳಿ',
    establishedYear: 2016,
    name: 'Malnad Areca & Spice Producer Society',
    nameEn: 'Malnad Arecanut & Black Pepper Collective',
    nameKn: 'ಮಲೆನಾಡು ಅಡಿಕೆ ಮತ್ತು ಕಾಳುಮೆಣಸು ಸಹಕಾರಿ ಸಂಘ',
    district: 'Shivamogga',
    memberCount: 3400,
    members: 3400,
    capacityPerMonthMT: 550,
    primaryCropsEn: ['Arecanut (Supari)', 'Coffee', 'Pepper'],
    primaryCropsKn: ['ಅಡಿಕೆ (ರಾಶಿ)', 'ಕಾಫಿ', 'ಕಾಳುಮೆಣಸು'],
    giTaggedCrops: ['Sirsi Supari', 'Malabar Pepper'],
    certifications: ['NCDC Cooperative Tier-1', 'Organic NPOP'],
    contactPerson: 'Smt. Sharadamma Hegde',
    leadContact: 'Smt. Sharadamma Hegde',
    contactRole: 'President',
    address: 'APMC Campus, Sagar Road, Shivamogga 577201',
    contactPhone: '+91 97422 34567',
    phone: '+91 97422 34567',
    specialty: 'Rasi Arecanut & Black Pepper',
    activeLots: [
      { cropNameEn: 'Rasi Idli Arecanut', cropNameKn: 'ರಾಶಿ ಇಡ್ಲಿ ಅಡಿಕೆ', grade: 'Sortex Cleaned Red', offeringPricePerKg: 495, quantityMT: 14, harvestWindow: 'Immediate Pickup' },
    ],
  },
  {
    id: 'fpo4',
    districtId: 'kalaburagi',
    promoter: 'SFAC',
    registrationNumber: 'KA-FPO-KLB-2020-219',
    talukEn: 'Chincholi Taluk',
    talukKn: 'ಚಿಂಚೋಳಿ ತಾಲೂಕು',
    establishedYear: 2020,
    name: 'Kalaburagi Tur Dal Processing FPO',
    nameEn: 'Kalaburagi GI Tur Dal Milling FPC',
    nameKn: 'ಕಲಬುರಗಿ ಜಿಐ ತೊಗರಿ ಬೇಳೆ ಸಂಸ್ಕರಣಾ ಎಫ್‌ಪಿಒ',
    district: 'Kalaburagi',
    memberCount: 1850,
    members: 1850,
    capacityPerMonthMT: 380,
    primaryCropsEn: ['Tur Dal', 'Bengal Gram'],
    primaryCropsKn: ['ತೊಗರಿ ಬೇಳೆ', 'ಕಡಲೆ'],
    giTaggedCrops: ['Kalaburagi Tur Dal (GI-2019)'],
    certifications: ['GI Certified', 'FSSAI Grade A', 'e-NAM Verified'],
    contactPerson: 'Sri. Mallikarjun Reddy',
    leadContact: 'Sri. Mallikarjun Reddy',
    contactRole: 'Chief Executive',
    address: 'Nehru Gunj Dal Mill Zone, Kalaburagi 585104',
    contactPhone: '+91 99001 89012',
    phone: '+91 99001 89012',
    specialty: 'Unpolished Gulbarga Tur Dal Pulses',
    activeLots: [
      { cropNameEn: 'Kalaburagi Tur Dal (Bheema)', cropNameKn: 'ಕಲಬುರಗಿ ತೊಗರಿ ಬೇಳೆ', grade: 'Unpolished Premium', offeringPricePerKg: 82, quantityMT: 25, harvestWindow: 'Fresh Milled' },
    ],
  },
  {
    id: 'fpo5',
    districtId: 'mandya',
    promoter: 'KAPPEC',
    registrationNumber: 'KA-FPO-MDY-2021-312',
    talukEn: 'Mandya & Maddur',
    talukKn: 'ಮಂಡ್ಯ & ಮದ್ದೂರು',
    establishedYear: 2021,
    name: 'Mandya Cauvery Organic Paddy & Banana FPO',
    nameEn: 'Mandya Cauvery Organic Paddy, Jaggery & Banana Collective',
    nameKn: 'ಮಂಡ್ಯ ಕಾವೇರಿ ಸಾವಯವ ಭತ್ತ, ಬೆಲ್ಲ ಮತ್ತು ಬಾಳೆ ಎಫ್‌ಪಿಒ',
    district: 'Mandya',
    memberCount: 1620,
    members: 1620,
    capacityPerMonthMT: 490,
    primaryCropsEn: ['Paddy', 'Banana', 'Ragi'],
    primaryCropsKn: ['ಭತ್ತ (ಸೋನಾ ಮಸೂರಿ)', 'ಬಾಳೆಹಣ್ಣು', 'ರಾಗಿ'],
    giTaggedCrops: ['Mandya Organic Jaggery'],
    certifications: ['KAPPEC Certified', 'Zero-Chemical Residue Tested'],
    contactPerson: 'Sri. Puttaraju Gowda',
    leadContact: 'Sri. Puttaraju Gowda',
    contactRole: 'FPO Director',
    address: 'MC Road Near Mandya APMC Yard, Mandya 571401',
    contactPhone: '+91 98862 45678',
    phone: '+91 98862 45678',
    specialty: 'Organic Sona Masuri, Nendran Banana & Jaggery',
    activeLots: [
      { cropNameEn: 'Paddy Sona Masuri (Raw)', cropNameKn: 'ಸೋನಾ ಮಸೂರಿ ಭತ್ತ', grade: 'Grade A Aged', offeringPricePerKg: 26, quantityMT: 30, harvestWindow: 'Available Now' },
      { cropNameEn: 'Yelakki / Cavendish Banana', cropNameKn: 'ಬಾಳೆಹಣ್ಣು', grade: 'Export Bunch', offeringPricePerKg: 24, quantityMT: 16, harvestWindow: 'Daily Harvest' },
    ],
  },
];
