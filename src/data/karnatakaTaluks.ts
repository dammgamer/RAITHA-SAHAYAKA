export interface VillageInfo {
  id: string;
  en: string;
  kn: string;
  lat: number;
  lng: number;
}

export interface TalukInfo {
  id: string;
  en: string;
  kn: string;
  lat: number;
  lng: number;
  villages: VillageInfo[];
}

export const KARNATAKA_TALUKS: Record<string, TalukInfo[]> = {
  kolar: [
    {
      id: 'kolar_taluk',
      en: 'Kolar Taluk',
      kn: 'ಕೋಲಾರ ತಾಲೂಕು',
      lat: 13.1367,
      lng: 78.1292,
      villages: [
        { id: 'v1', en: 'Vemgal', kn: 'ವೆಂಗಲ್', lat: 13.18, lng: 78.05 },
        { id: 'v2', en: 'Halahalli', kn: 'ಹಲಹಳ್ಳಿ', lat: 13.12, lng: 78.15 },
      ],
    },
    {
      id: 'bangarapet',
      en: 'Bangarapet Taluk',
      kn: 'ಬಂಗಾರಪೇಟೆ ತಾಲೂಕು',
      lat: 12.9868,
      lng: 78.1923,
      villages: [
        { id: 'v3', en: 'Kamasamudra', kn: 'ಕಾಮಸಮುದ್ರ', lat: 12.95, lng: 78.22 },
      ],
    },
    {
      id: 'malur',
      en: 'Malur Taluk',
      kn: 'ಮಾಲೂರು ತಾಲೂಕು',
      lat: 13.0782,
      lng: 77.9463,
      villages: [
        { id: 'v4', en: 'Lakkur', kn: 'ಲಕ್ಕೂರು', lat: 13.05, lng: 77.9 },
      ],
    },
  ],
  mandya: [
    {
      id: 'mandya_taluk',
      en: 'Mandya Taluk',
      kn: 'ಮಂಡ್ಯ ತಾಲೂಕು',
      lat: 12.5218,
      lng: 76.8956,
      villages: [
        { id: 'vm1', en: 'Keragodu', kn: 'ಕೆರಗೋಡು', lat: 12.58, lng: 76.92 },
      ],
    },
    {
      id: 'maddur',
      en: 'Maddur Taluk',
      kn: 'ಮದ್ದೂರು ತಾಲೂಕು',
      lat: 12.5844,
      lng: 77.0449,
      villages: [
        { id: 'vm2', en: 'Besagarahalli', kn: 'ಬೆಸಗರಹಳ್ಳಿ', lat: 12.62, lng: 77.01 },
      ],
    },
  ],
  bangalore: [
    {
      id: 'yelahanka',
      en: 'Yelahanka Taluk',
      kn: 'ಯಲಹಂಕ ತಾಲೂಕು',
      lat: 13.1007,
      lng: 77.5963,
      villages: [
        { id: 'v5', en: 'Rajanukunte', kn: 'ರಾಜಾನುಕುಂಟೆ', lat: 13.18, lng: 77.56 },
      ],
    },
  ],
  haveri: [
    {
      id: 'byadgi',
      en: 'Byadgi Taluk',
      kn: 'ಬ್ಯಾಡಗಿ ತಾಲೂಕು',
      lat: 14.6865,
      lng: 75.4984,
      villages: [
        { id: 'v6', en: 'Kaginele', kn: 'ಕಾಗಿನೆಲೆ', lat: 14.75, lng: 75.42 },
      ],
    },
  ],
  shivamogga: [
    {
      id: 'shivamogga_taluk',
      en: 'Shivamogga Taluk',
      kn: 'ಶಿವಮೊಗ್ಗ ತಾಲೂಕು',
      lat: 13.9299,
      lng: 75.5681,
      villages: [
        { id: 'v7', en: 'Holehonnur', kn: 'ಹೊಳೆಹೊನ್ನೂರು', lat: 13.82, lng: 75.65 },
      ],
    },
  ],
};

export function getTaluksForDistrict(
  districtId: string,
  districtEn?: string,
  districtKn?: string,
  lat?: number,
  lng?: number
): TalukInfo[] {
  const existing = KARNATAKA_TALUKS[districtId];
  if (existing && existing.length > 0) return existing;

  const baseEn = districtEn || 'District HQ';
  const baseKn = districtKn || 'ಜಿಲ್ಲಾ ಕೇಂದ್ರ';
  const baseLat = typeof lat === 'number' ? lat : 14.52;
  const baseLng = typeof lng === 'number' ? lng : 75.72;

  return [
    {
      id: `${districtId}_hq_taluk`,
      en: `${baseEn} Taluk`,
      kn: `${baseKn} ತಾಲೂಕು`,
      lat: baseLat,
      lng: baseLng,
      villages: [
        {
          id: `${districtId}_v_def`,
          en: `${baseEn} Grama`,
          kn: `${baseKn} ಗ್ರಾಮ`,
          lat: baseLat,
          lng: baseLng,
        },
      ],
    },
  ];
}
