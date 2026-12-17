import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMandyaMarketHtml,
  buildLiveApmcPayload,
  computeLiveModalRate,
} from './apmcRates';

test('parseMandyaMarketHtml extracts tomato, onion, potato, and banana prices cleanly', () => {
  const sampleHtml = `
    <table>
      <tr><th>Vegetable</th><th>Wholesale Price</th><th>Retail Price</th><th>Unit</th></tr>
      <tr><td>Tomato</td><td>₹ 28</td><td>₹ 36 - 42</td><td>1kg</td></tr>
      <tr><td>Onion Big</td><td>₹ 32</td><td>₹ 40</td><td>1kg</td></tr>
      <tr><td>Potato</td><td>₹ 26</td><td>₹ 35</td><td>1kg</td></tr>
      <tr><td>Green Chilli</td><td>₹ 55</td><td>₹ 70</td><td>1kg</td></tr>
      <tr><td>Banana</td><td>₹ 30</td><td>₹ 40</td><td>1kg</td></tr>
    </table>
  `;

  const parsed = parseMandyaMarketHtml(sampleHtml);
  assert.equal(parsed.tomato?.modalPriceKg, 28);
  assert.equal(parsed.onion?.modalPriceKg, 32);
  assert.equal(parsed.potato?.modalPriceKg, 26);
  assert.equal(parsed.banana?.modalPriceKg, 30);
  // Green chilli vegetable price (~55/kg) must NOT clobber dry Byadgi chilli baseline (~420/kg)
  assert.equal(parsed.chilli, undefined);
});

test('buildLiveApmcPayload populates Mandya adjustments and portal metadata', () => {
  const parsed = {
    tomato: { modalPriceKg: 38, minPriceKg: 33, maxPriceKg: 43, rawName: 'Tomato' },
  };
  const payload = buildLiveApmcPayload(parsed, true, new Date('2026-12-17T06:00:00Z'));
  assert.equal(payload.success, true);
  assert.equal(payload.fetchedFromLivePortal, true);
  assert.match(payload.portalSource, /vegetablemarketprice\.com\/market\/mandya\/today/);
  assert.equal(payload.adjustments.tomato.liveModalKg, 38);
  assert.equal(payload.adjustments.tomato.delta, 4); // 38 - 34 base
  assert.ok(payload.activeTickers.some((t) => t.cropId === 'tomato' && t.modalPriceKg === 38));
});

test('computeLiveModalRate prioritizes liveModalKg scaled by mandi modifier', () => {
  assert.equal(computeLiveModalRate(34, 1.1, { liveModalKg: 40, delta: 6 }), 44);
  assert.equal(computeLiveModalRate(34, 1.0, { delta: -4 }), 30);
  assert.equal(computeLiveModalRate(10, 0.5, { delta: -10 }), 5);
});
