export interface Crop {
  id: string;
  en: string;
  kn: string;
  base: number;
  group: string;
  variety?: string;
  glyph: string;
}

export interface Mandi {
  id: string;
  nameEn: string;
  nameKn: string;
  districtId: string;
  lat: number;
  lng: number;
  priceModifier: number;
  isSpecialized?: string;
  zone?: string;
}

export interface District {
  id: string;
  en: string;
  kn: string;
  lat: number;
  lng: number;
  zone: string;
}

export interface MarketplaceLot {
  id?: number;
  lotRef: string;
  farmerUid: string;
  farmerName: string;
  farmerPhone: string;
  cropId: string;
  cropName: string;
  districtId: string;
  placeName: string;
  qtyKg: number;
  askingPricePerKg: number;
  isOrganic?: boolean;
  notes?: string;
  status: 'available' | 'sold' | 'dispatched';
  createdAt?: string;
}

export interface PriceAlert {
  id: number | string;
  userUid?: string;
  cropId: string;
  mandiId: string;
  targetPrice: number;
  condition: 'above' | 'below';
  isActive: boolean;
  lastTriggeredAt?: string;
  createdAt?: string;
}

export interface TriggeredNotification {
  cropId: string;
  cropName: string;
  mandiName: string;
  price: number;
  target: number;
}
