export interface WasteLogEntry {
  id: string | number;
  wasteType: string;
  disposalMethod: string;
  quantityKg: number;
  carbonSavedKg: number;
  pointsEarned: number;
  notes?: string;
  farmerName?: string;
  createdAt?: string;
}

export interface WasteStats {
  totalPoints: number;
  totalKg: number;
  carbonSavedKg: number;
  tierName: string;
}

export interface MatchedSchemeItem {
  id: string;
  titleEn: string;
  titleKn: string;
  subsidyAmount: string;
  eligibilityStatus: string;
  department: string;
  portalUrl: string;
  description: string;
}

export function createWasteLogEntry(input: {
  wasteType: string;
  disposalMethod: string;
  quantityKg: number;
  notes?: string;
  farmerName?: string;
  id?: string;
}): WasteLogEntry {
  const qty = Math.max(1, Number(input.quantityKg) || 0);
  const carbonSavedKg = Number((qty * 1.5).toFixed(2));
  const pointsEarned = Math.round(qty * 2);

  return {
    id: input.id || `wl-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    wasteType: String(input.wasteType),
    disposalMethod: String(input.disposalMethod),
    quantityKg: qty,
    carbonSavedKg,
    pointsEarned,
    notes: input.notes ? String(input.notes) : '',
    farmerName: input.farmerName ? String(input.farmerName) : 'Farmer',
    createdAt: new Date().toISOString(),
  };
}

export function computeWasteStats(logs: WasteLogEntry[]): WasteStats {
  const totalKg = logs.reduce((acc, item) => acc + (Number(item.quantityKg) || 0), 0);
  const totalPoints = logs.reduce(
    (acc, item) => acc + (Number(item.pointsEarned) || Math.round((Number(item.quantityKg) || 0) * 2)),
    0
  );
  const carbonSavedKg = Number((totalKg * 1.5).toFixed(1));

  const tierName =
    totalPoints >= 1000
      ? 'Eco-Krishi Champion (ಪರಿಸರ ಚಾಂಪಿಯನ್)'
      : totalPoints >= 400
      ? 'Sustainable Farmer (ಸುಸ್ಥಿರ ರೈತ)'
      : 'Green Beginner (ಹಸಿರು ಸಾಧಕ)';

  return {
    totalPoints,
    totalKg,
    carbonSavedKg,
    tierName,
  };
}

export function matchKarnatakaSchemesFromStats(stats: WasteStats): MatchedSchemeItem[] {
  const { totalKg, totalPoints } = stats;

  return [
    {
      id: 'krishi_bhagya_mulching',
      titleEn: 'Krishi Bhagya Residue Mulching & Farm Pond Subsidy',
      titleKn: 'ಕೃಷಿ ಭಾಗ್ಯ ಬೆಳೆ ತ್ಯಾಜ್ಯ ಮಲ್ಚಿಂಗ್ ಹಾಗೂ ಕೃಷಿಹೊಂಡ ಸಹಾಯಧನ',
      subsidyAmount: '₹25,000 grant + 80% drip irrigation subsidy',
      eligibilityStatus: totalKg >= 50 ? 'Eligible / ಅರ್ಹರಿದ್ದೀರಿ' : 'Log 50kg+ waste to unlock',
      department: 'Karnataka Department of Agriculture',
      portalUrl: 'https://raitamitra.karnataka.gov.in/',
      description: 'Subsidized drip irrigation and bio-decomposer kits for in-situ crop residue management.',
    },
    {
      id: 'stubble_management_equip',
      titleEn: 'In-Situ Crop Residue Management (CRM) Machinery Subsidy',
      titleKn: 'ಬೆಳೆ ಅವಶೇಷ ನಿರ್ವಹಣೆ (CRM) ಯಂತ್ರೋಪಕರಣ ಸಹಾಯಧನ',
      subsidyAmount: '50% to 80% subsidy on Super Seeder, Mulcher & Rotavator',
      eligibilityStatus: totalPoints >= 200 ? 'Eligible / ಅರ್ಹರಿದ್ದೀರಿ' : `Need ${Math.max(0, 200 - totalPoints)} more points`,
      department: 'Central & State Agriculture Mechanization Scheme',
      portalUrl: 'https://agrimachinery.nic.in/',
      description: 'Financial assistance for farmer cooperatives and individual farmers purchasing stubble management machinery.',
    },
    {
      id: 'raitha_sanjeevani_organic',
      titleEn: 'Raitha Sanjeevani Organic Farming & Composting Incentive',
      titleKn: 'ರೈತ ಸಂಜೀವನಿ ಸಾವಯವ ಕೃಷಿ ಹಾಗೂ ಕಾಂಪೋಸ್ಟ್ ಪ್ರೋತ್ಸಾಹಧನ',
      subsidyAmount: '₹10,000 direct benefit transfer + free bio-cultures',
      eligibilityStatus: 'Eligible / ಅರ್ಹರಿದ್ದೀರಿ',
      department: 'Karnataka Organic Farming Mission',
      portalUrl: 'https://raitamitra.karnataka.gov.in/',
      description: 'Encouraging farmers converting crop stubble into rich vermicompost and organic manure.',
    },
    {
      id: 'carbon_credit_voucher',
      titleEn: 'Karnataka Green Carbon Credit Reward Voucher',
      titleKn: 'ಕರ್ನಾಟಕ ಹಸಿರು ಇಂಗಾಲ ಕ್ರೆಡಿಟ್ ರಿವಾರ್ಡ್ ವೋಚರ್',
      subsidyAmount: `₹${Math.round(totalKg * 1.5 * 1.5)} Redeemable FPO Voucher`,
      eligibilityStatus: totalKg > 0 ? 'Ready to Claim / ಪಡೆಯಲು ಸಿದ್ಧ' : 'Log waste to generate credits',
      department: 'Raitha Sahayaka FPO Green Alliance',
      portalUrl: '#fpo-hub',
      description: 'Redeem accumulated carbon credits for certified organic seeds, bio-pesticides, and FPO store discounts.',
    },
  ];
}
