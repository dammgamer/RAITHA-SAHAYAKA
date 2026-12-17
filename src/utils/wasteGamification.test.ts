import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWasteLogEntry,
  computeWasteStats,
  matchKarnatakaSchemesFromStats,
} from './wasteGamification';

test('createWasteLogEntry calculates 2 pts/kg and 1.5 kg CO2e/kg cleanly', () => {
  const entry = createWasteLogEntry({
    wasteType: 'paddy_stubble',
    disposalMethod: 'decomposer_spray',
    quantityKg: 250,
    notes: 'Plot 12',
    farmerName: 'Ramesh',
  });

  assert.equal(entry.quantityKg, 250);
  assert.equal(entry.pointsEarned, 500);
  assert.equal(entry.carbonSavedKg, 375);
  assert.equal(entry.farmerName, 'Ramesh');
});

test('computeWasteStats aggregates totals and advances farmer tier accurately', () => {
  const logs = [
    createWasteLogEntry({ wasteType: 'paddy_stubble', disposalMethod: 'bio_compost', quantityKg: 90 }),
    createWasteLogEntry({ wasteType: 'sugarcane_trash', disposalMethod: 'vermicompost', quantityKg: 450 }),
  ];
  const stats = computeWasteStats(logs);

  assert.equal(stats.totalKg, 540);
  assert.equal(stats.totalPoints, 1080);
  assert.equal(stats.carbonSavedKg, 810);
  assert.match(stats.tierName, /Eco-Krishi Champion/);
});

test('matchKarnatakaSchemesFromStats unlocks all 4 schemes once thresholds are met', () => {
  const schemes = matchKarnatakaSchemesFromStats({
    totalKg: 340,
    totalPoints: 680,
    carbonSavedKg: 510,
    tierName: 'Sustainable Farmer (ಸುಸ್ಥಿರ ರೈತ)',
  });

  assert.equal(schemes.length, 4);
  assert.ok(schemes[0].eligibilityStatus.includes('Eligible'));
  assert.ok(schemes[1].eligibilityStatus.includes('Eligible'));
  assert.match(schemes[3].subsidyAmount, /765/);
});
