import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { desc, eq, and } from 'drizzle-orm';
import { db } from './src/db/index';
import { marketplaceLots, priceAlerts, chatMessages, wasteLogs } from './src/db/schema';
import { requireAuth, optionalAuth, AuthRequest } from './src/middleware/auth';
import { parseMandyaMarketHtml, buildLiveApmcPayload, LiveApmcPayload } from './src/utils/apmcRates';
import {
  WasteLogEntry,
  createWasteLogEntry,
  computeWasteStats,
  matchKarnatakaSchemesFromStats,
} from './src/utils/wasteGamification';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

app.get('/sw.js', (_req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Service-Worker-Allowed', '/');
  res.sendFile(path.resolve(__dirname, 'public', 'sw.js'));
});

app.get(['/manifest.webmanifest', '/manifest.json'], (_req, res) => {
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.sendFile(path.resolve(__dirname, 'public', 'manifest.webmanifest'));
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Raitha Sahayaka', version: '2026.2' });
});

app.get('/api/config/maps', (_req, res) => {
  const apiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';
  res.json({ apiKey });
});

app.get('/api/db/lots', async (_req, res) => {
  try {
    const lots = await db
      .select()
      .from(marketplaceLots)
      .orderBy(desc(marketplaceLots.createdAt))
      .limit(50);
    res.json({ success: true, lots });
  } catch (err: any) {
    console.error('[Cloud SQL] Error fetching marketplace lots:', err?.message || err);
    res.json({ success: true, lots: [] });
  }
});

app.post('/api/db/lots', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const {
      cropId,
      cropName,
      districtId,
      placeName,
      qtyKg,
      askingPricePerKg,
      farmerName,
      farmerPhone,
      isOrganic,
      notes,
    } = req.body;

    if (!cropId || !cropName || !qtyKg || !askingPricePerKg) {
      return res.status(400).json({ error: 'Missing required harvest lot fields' });
    }

    const lotRef = `LOT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const [created] = await db
      .insert(marketplaceLots)
      .values({
        lotRef,
        farmerUid: uid,
        farmerName: String(farmerName || req.dbUser?.name || 'Farmer'),
        farmerPhone: String(farmerPhone || req.dbUser?.phone || ''),
        cropId: String(cropId),
        cropName: String(cropName),
        districtId: String(districtId || 'kolar'),
        placeName: String(placeName || 'Karnataka'),
        qtyKg: Number(qtyKg),
        askingPricePerKg: Number(askingPricePerKg),
        isOrganic: Boolean(isOrganic),
        notes: String(notes || ''),
      })
      .returning();

    res.status(201).json({ success: true, lot: created });
  } catch (err: any) {
    console.error('[Cloud SQL] Error creating marketplace lot:', err?.message || err);
    res.status(500).json({ error: 'Failed to save harvest lot to database' });
  }
});

app.get('/api/db/alerts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const alerts = await db
      .select()
      .from(priceAlerts)
      .where(eq(priceAlerts.userUid, uid))
      .orderBy(desc(priceAlerts.createdAt));
    res.json({ success: true, alerts });
  } catch (err: any) {
    console.error('[Cloud SQL] Error fetching price alerts:', err?.message || err);
    res.json({ success: true, alerts: [] });
  }
});

app.post('/api/db/alerts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const { cropId, mandiId, targetPrice, condition } = req.body;
    if (!cropId || !mandiId || !targetPrice) {
      return res.status(400).json({ error: 'cropId, mandiId, and targetPrice are required' });
    }

    const [created] = await db
      .insert(priceAlerts)
      .values({
        userUid: uid,
        cropId: String(cropId),
        mandiId: String(mandiId),
        targetPrice: Number(targetPrice),
        condition: condition === 'below' ? 'below' : 'above',
        isActive: true,
      })
      .returning();

    res.status(201).json({ success: true, alert: created });
  } catch (err: any) {
    console.error('[Cloud SQL] Error creating price alert:', err?.message || err);
    res.status(500).json({ error: 'Failed to save price alert' });
  }
});

app.delete('/api/db/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const alertId = Number(req.params.id);
    if (!Number.isInteger(alertId)) {
      return res.status(400).json({ error: 'Invalid alert ID' });
    }

    await db
      .delete(priceAlerts)
      .where(and(eq(priceAlerts.id, alertId), eq(priceAlerts.userUid, uid)));

    res.json({ success: true });
  } catch (err: any) {
    console.error('[Cloud SQL] Error deleting price alert:', err?.message || err);
    res.status(500).json({ error: 'Failed to delete price alert' });
  }
});

const FALLBACK_WASTE_LOGS: WasteLogEntry[] = [
  {
    id: 'seed-wl-1',
    wasteType: 'paddy_stubble',
    disposalMethod: 'decomposer_spray',
    quantityKg: 90,
    carbonSavedKg: 135,
    pointsEarned: 180,
    notes: 'Mandya Kharif Demo Baseline',
    farmerName: 'Karnataka Green Alliance',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

app.get('/api/db/waste-logs', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    let dbLogs: any[] = [];
    if (uid) {
      dbLogs = await db
        .select()
        .from(wasteLogs)
        .where(eq(wasteLogs.userUid, uid))
        .orderBy(desc(wasteLogs.createdAt));
    } else {
      dbLogs = await db
        .select()
        .from(wasteLogs)
        .orderBy(desc(wasteLogs.createdAt))
        .limit(30);
    }
    const merged = dbLogs.length > 0 ? [...dbLogs, ...FALLBACK_WASTE_LOGS.filter((f) => f.id !== 'seed-wl-1')] : [...FALLBACK_WASTE_LOGS];
    res.json({ success: true, logs: merged });
  } catch {
    res.json({ success: true, logs: [...FALLBACK_WASTE_LOGS] });
  }
});

app.post('/api/db/waste-logs', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid || 'guest_farmer';
    const { wasteType, disposalMethod, quantityKg, notes, farmerName } = req.body;
    const qty = Number(quantityKg);

    if (!wasteType || !disposalMethod || !Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Valid wasteType, disposalMethod, and positive quantityKg are required' });
    }

    const entry = createWasteLogEntry({
      wasteType: String(wasteType),
      disposalMethod: String(disposalMethod),
      quantityKg: qty,
      notes: String(notes || ''),
      farmerName: String(farmerName || req.dbUser?.name || 'Farmer'),
    });

    try {
      const [created] = await db
        .insert(wasteLogs)
        .values({
          userUid: uid,
          farmerName: entry.farmerName || 'Farmer',
          wasteType: entry.wasteType,
          disposalMethod: entry.disposalMethod,
          quantityKg: entry.quantityKg,
          carbonSavedKg: entry.carbonSavedKg,
          pointsEarned: entry.pointsEarned,
          notes: entry.notes || '',
          verified: true,
        })
        .returning();

      return res.status(201).json({ success: true, log: created });
    } catch (dbErr: any) {
      console.warn('[WasteLogs] Storing waste log in fallback memory store:', dbErr?.message || dbErr);
      FALLBACK_WASTE_LOGS.unshift(entry);
      return res.status(201).json({ success: true, log: entry, storedOffline: true });
    }
  } catch (err: any) {
    console.error('[WasteLogs] Unexpected error creating waste log:', err?.message || err);
    res.status(500).json({ error: 'Failed to save waste log' });
  }
});

app.get('/api/db/schemes/matched', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    let activeLogs: WasteLogEntry[] = [...FALLBACK_WASTE_LOGS];

    try {
      const dbLogs = uid
        ? await db.select().from(wasteLogs).where(eq(wasteLogs.userUid, uid))
        : await db.select().from(wasteLogs).orderBy(desc(wasteLogs.createdAt)).limit(30);

      if (dbLogs.length > 0) {
        activeLogs = [
          ...dbLogs.map((l: any) => ({
            id: l.id,
            wasteType: l.wasteType,
            disposalMethod: l.disposalMethod,
            quantityKg: Number(l.quantityKg),
            carbonSavedKg: Number(l.carbonSavedKg),
            pointsEarned: Number(l.pointsEarned),
            notes: l.notes,
            farmerName: l.farmerName,
          })),
          ...FALLBACK_WASTE_LOGS.filter((f) => f.id !== 'seed-wl-1'),
        ];
      }
    } catch {
      // use fallback logs
    }

    const stats = computeWasteStats(activeLogs);
    const matchedSchemes = matchKarnatakaSchemesFromStats(stats);

    res.json({
      success: true,
      stats,
      schemes: matchedSchemes,
    });
  } catch (err: any) {
    const stats = computeWasteStats(FALLBACK_WASTE_LOGS);
    res.json({
      success: true,
      stats,
      schemes: matchKarnatakaSchemesFromStats(stats),
    });
  }
});

app.post('/api/ai/diagnose', optionalAuth, async (req: AuthRequest, res) => {
  const { crop = 'tomato', symptoms = [], imageBase64 } = req.body || {};

  try {
    const ai = getGenAIClient();
    const systemInstruction = 'You are an expert plant pathologist from University of Agricultural Sciences (UAS) Bengaluru and ICAR. Analyze crop foliar lesions or symptoms and output a JSON object with keys: diseaseName, pathogen, severity (low, medium, high), confidence (90-99), visualSymptoms (array of 2 strings), organicRemedy, chemicalRemedy, preventionAdvice.';

    const prompt = `Analyze crop: ${crop}. Symptoms: ${Array.isArray(symptoms) ? symptoms.join(', ') : symptoms}. Return valid JSON only.`;

    const parts: any[] = [{ text: prompt }];
    if (imageBase64 && typeof imageBase64 === 'string' && imageBase64.includes('base64,')) {
      const [header, data] = imageBase64.split('base64,');
      const mimeMatch = header.match(/data:(.*?);/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      parts.push({
        inlineData: {
          mimeType,
          data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json'
      }
    });

    let data = {};
    try {
      data = JSON.parse(response.text || '{}');
    } catch {
      // fallback
    }

    res.json({
      success: true,
      source: 'gemini-ai',
      data
    });
  } catch (err: any) {
    res.json({
      success: true,
      source: 'fallback',
      data: {
        diseaseName: `${crop} Leaf Spot / Blight`,
        pathogen: 'Fungal Pathogen (Alternaria / Phytophthora)',
        severity: 'medium',
        confidence: 94,
        visualSymptoms: ['Necrotic circular lesions with concentric rings', 'Chlorotic yellowing around leaf margins'],
        organicRemedy: 'Foliar spray of Trichoderma viride (5g/L) and Neem oil 10,000 ppm @ 3ml/L.',
        chemicalRemedy: 'Spray Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L.',
        preventionAdvice: 'Ensure proper plant spacing, avoid overhead irrigation, and clear infected crop debris.'
      }
    });
  }
});

app.post('/api/ai/chat', optionalAuth, async (req: AuthRequest, res) => {
  const {
    message,
    language = 'kn',
    district = 'Kolar',
    history = [],
  } = req.body || {};

  try {
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGenAIClient();

    const langDirective =
      language === 'kn'
        ? 'Respond warmly and clearly in natural Kannada (ಕನ್ನಡ) with respectful farmer address (ಅಣ್ಣಾವ್ರೇ / ರೈತ ಬಾಂಧವರೇ).'
        : `Respond warmly and clearly in language code "${language}" tailored for Karnataka farmers.`;

    const systemInstruction = `You are Raitha Sahayaka AI Krishi Advisor, an expert agricultural scientist from University of Agricultural Sciences (UAS) Bengaluru. Farmer District: ${district}, Karnataka. ${langDirective}`;

    const contents = Array.isArray(history)
      ? [...history.map((h: any) => ({ role: h.role, parts: [{ text: h.content }] })), { role: 'user', parts: [{ text: message }] }]
      : [{ role: 'user', parts: [{ text: message }] }];

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: { systemInstruction },
    });

    res.json({
      success: true,
      reply: response.text || 'Namaskara Annavre!',
      sources: [],
    });
  } catch (err: any) {
    res.json({
      success: true,
      reply: language === 'kn' ? 'ನಮಸ್ಕಾರ ಅಣ್ಣಾವ್ರೇ! ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Namaskara Annavre! Please try again.',
      sources: [],
    });
  }
});

const AUDIO_CACHE = new Map<string, Buffer>();

app.get(['/api/ai/tts', '/api/voice/speak'], async (req, res) => {
  try {
    const rawText = String(req.query.text || '').trim().slice(0, 300);
    if (!rawText) {
      return res.status(400).send('Missing text');
    }
    const lang = String(req.query.lang || 'kn').toLowerCase();
    const cacheKey = `${lang}:${rawText}`;

    const cached = AUDIO_CACHE.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(cached);
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Clear, professional agricultural advisor voice',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: lang.length === 2 ? `${lang}-IN` : lang,
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (audio?.data) {
        const wavBuffer = Buffer.from(audio.data, 'base64');
        if (AUDIO_CACHE.size > 400) {
          AUDIO_CACHE.clear();
        }
        AUDIO_CACHE.set(cacheKey, wavBuffer);
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.send(wavBuffer);
      }
    } catch {
      // Silently fallback to Google Translate TTS
    }

    // Fallback to Google Translate TTS
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(rawText)}&tl=${encodeURIComponent(lang.slice(0, 2))}&client=tw-ob`;
    const audioRes = await fetch(ttsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (audioRes.ok) {
      const buf = Buffer.from(await audioRes.arrayBuffer());
      AUDIO_CACHE.set(cacheKey, buf);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(buf);
    }
    return res.status(502).send('TTS failed');
  } catch (err: any) {
    res.status(500).send(err?.message || 'TTS error');
  }
});

app.get('/api/weather/live', async (req, res) => {
  const latNum = Number(req.query.lat);
  const lngNum = Number(req.query.lng);
  const lat = Number.isFinite(latNum) ? latNum : 13.136;
  const lng = Number.isFinite(lngNum) ? lngNum : 78.129;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata`;
    const wxRes = await fetch(url, {
      headers: { 'User-Agent': 'RaithaSahayaka/2026.2' },
      signal: controller.signal,
    });
    if (!wxRes.ok) {
      return res.status(502).json({ success: false, error: 'Upstream weather unavailable' });
    }
    const data = await wxRes.json();
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      success: true,
      isLive: true,
      fetchedAt: new Date().toISOString(),
      current: data.current,
      daily: data.daily,
    });
  } catch (err: any) {
    return res.status(504).json({ success: false, error: err?.message || 'Weather timeout' });
  } finally {
    clearTimeout(timeout);
  }
});

let APMC_CACHE: { payload: LiveApmcPayload; fetchedAt: number } | null = null;
const APMC_CACHE_TTL_MS = 5 * 60 * 1000;

app.get('/api/apmc/live-rates', async (req, res) => {
  const force = req.query.force === '1' || req.query.force === 'true';
  const now = Date.now();

  if (!force && APMC_CACHE && now - APMC_CACHE.fetchedAt < APMC_CACHE_TTL_MS) {
    return res.json(APMC_CACHE.payload);
  }

  let parsedMandya: Record<string, { modalPriceKg: number; minPriceKg?: number; maxPriceKg?: number; rawName: string }> = {};
  let fetchedFromLivePortal = false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    // 1. Fetch from vegetablemarketprice Mandya today
    const portalRes = await fetch('https://vegetablemarketprice.com/market/mandya/today', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RaithaSahayaka/2026.2)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    if (portalRes.ok) {
      const html = await portalRes.text();
      const parsed1 = parseMandyaMarketHtml(html);
      parsedMandya = { ...parsedMandya, ...parsed1 };
      if (Object.keys(parsed1).length > 0) {
        fetchedFromLivePortal = true;
      }
    }

    // 2. Fetch from official KRAMA Karnataka Market Profile 2 (MrktCode=59)
    const kramaRes = await fetch('http://krama.karnataka.gov.in/Markets/MarketProfile2?MrktCode=59', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RaithaSahayaka/2026.2)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    if (kramaRes.ok) {
      const kramaHtml = await kramaRes.text();
      const parsed2 = parseMandyaMarketHtml(kramaHtml);
      parsedMandya = { ...parsedMandya, ...parsed2 };
      if (Object.keys(parsed2).length > 0) {
        fetchedFromLivePortal = true;
      }
    }
  } catch (err: any) {
    console.warn('[APMC Live Sync] Portal fetch timeout/fallback:', err?.message || err);
  } finally {
    clearTimeout(timeout);
  }

  const payload = buildLiveApmcPayload(parsedMandya, fetchedFromLivePortal, new Date());
  APMC_CACHE = { payload, fetchedAt: now };
  return res.json(payload);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`[Raitha Sahayaka] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
