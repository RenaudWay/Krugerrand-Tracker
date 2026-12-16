import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ---------------------------------------------------------
// Live market data (free sources, no API keys)
//  - Gold spot price (USD / troy oz): https://api.gold-api.com/price/XAU
//  - Exchange rates (European Central Bank): https://api.frankfurter.dev
//  - Price history for the charts: Yahoo Finance chart data for COMEX gold futures (GC=F)
// Each answer is cached for a short time, and the last good answer is kept if a source is down.
// ---------------------------------------------------------
const KRUGERRAND_PREMIUM_PCT = 3.2; // typical dealer premium over spot gold (an estimate, not a live figure)

type Timeframe = '1D' | '5D' | '30D' | '6M' | '1Y' | '5Y' | '25Y';
const TIMEFRAMES: Timeframe[] = ['1D', '5D', '30D', '6M', '1Y', '5Y', '25Y'];

const HISTORY: Record<Timeframe, { range: string; interval: string; label: string; resolution: string; ttlMs: number }> = {
  '1D': { range: '1d', interval: '15m', label: '1 Day', resolution: '24 Hours • 15-Minute Intervals', ttlMs: 60_000 },
  '5D': { range: '5d', interval: '1h', label: '5 Days', resolution: '5 Days • 1-Hour Intervals', ttlMs: 5 * 60_000 },
  '30D': { range: '1mo', interval: '1d', label: '30 Days', resolution: '30 Days • Daily Closing', ttlMs: 30 * 60_000 },
  '6M': { range: '6mo', interval: '1d', label: '6 Months', resolution: '6 Months • Daily Closing', ttlMs: 60 * 60_000 },
  '1Y': { range: '1y', interval: '1wk', label: '1 Year', resolution: '12 Months • Weekly Intervals', ttlMs: 60 * 60_000 },
  '5Y': { range: '5y', interval: '1mo', label: '5 Years', resolution: '5 Years • Monthly Intervals', ttlMs: 6 * 3600_000 },
  '25Y': { range: 'max', interval: '3mo', label: '25 Years', resolution: '25 Years • Quarterly Intervals', ttlMs: 6 * 3600_000 },
};

const cache = new Map<string, { at: number; value: any }>();
async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value;
  try {
    const value = await load();
    cache.set(key, { at: Date.now(), value });
    return value;
  } catch (err) {
    if (hit) {
      console.warn(`Using the last good ${key} (source unavailable):`, (err as Error).message);
      return hit.value;
    }
    throw err;
  }
}

async function getJSON(url: string): Promise<any> {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

async function getSpotGold(): Promise<{ priceUSD: number; updatedAt: string; source: string }> {
  return cached('spot gold price', 60_000, async () => {
    try {
      const d = await getJSON('https://api.gold-api.com/price/XAU');
      if (typeof d.price !== 'number') throw new Error('no price in the answer');
      return { priceUSD: d.price, updatedAt: d.updatedAt || new Date().toISOString(), source: 'gold-api.com' };
    } catch (err) {
      // Second choice: the latest COMEX gold futures price
      const d = await getJSON('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?range=1d&interval=1h');
      const meta = d?.chart?.result?.[0]?.meta;
      if (typeof meta?.regularMarketPrice !== 'number') throw err;
      return { priceUSD: meta.regularMarketPrice, updatedAt: new Date((meta.regularMarketTime || Date.now() / 1000) * 1000).toISOString(), source: 'Yahoo Finance (gold futures)' };
    }
  });
}

// Silver and platinum for the ticker bar (null if the source is down)
async function getMetalUSD(symbol: 'XAG' | 'XPT'): Promise<number | null> {
  try {
    return await cached(`${symbol} price`, 60_000, async () => {
      const d = await getJSON(`https://api.gold-api.com/price/${symbol}`);
      if (typeof d.price !== 'number') throw new Error('no price in the answer');
      return Number(d.price.toFixed(2));
    });
  } catch {
    return null;
  }
}

async function getCurrencyRates(): Promise<{ rates: Record<'USD' | 'ZAR' | 'EUR' | 'GBP', number>; date: string }> {
  return cached('exchange rates', 6 * 3600_000, async () => {
    const d = await getJSON('https://api.frankfurter.dev/v1/latest?base=USD&symbols=ZAR,EUR,GBP');
    const { ZAR, EUR, GBP } = d.rates || {};
    if (![ZAR, EUR, GBP].every((v) => typeof v === 'number')) throw new Error('missing exchange rates');
    return { rates: { USD: 1, ZAR, EUR, GBP }, date: d.date };
  });
}

function pointLabel(tf: Timeframe, date: Date): string {
  if (tf === '1D') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (tf === '5D') return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit' });
  if (tf === '30D' || tf === '6M') return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  if (tf === '1Y') return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
  if (tf === '5Y') return date.toLocaleDateString([], { month: 'short', year: 'numeric' });
  return date.getFullYear().toString();
}

// Real gold price history from Yahoo Finance, turned into Krugerrand prices (gold x (1 + premium))
async function getHistory(tf: Timeframe) {
  const h = HISTORY[tf];
  return cached(`${tf} history`, h.ttlMs, async () => {
    const d = await getJSON(`https://query1.finance.yahoo.com/v8/finance/chart/GC=F?range=${h.range}&interval=${h.interval}`);
    const r = d?.chart?.result?.[0];
    const q = r?.indicators?.quote?.[0];
    if (!r?.timestamp || !q) throw new Error(`no ${tf} price history in the answer`);
    const cutoff = tf === '25Y' ? Date.now() - 25 * 365.25 * 24 * 3600_000 : 0;
    const k = 1 + KRUGERRAND_PREMIUM_PCT / 100;
    const points = [];
    for (let i = 0; i < r.timestamp.length; i++) {
      const close = q.close?.[i];
      if (typeof close !== 'number') continue;
      const date = new Date(r.timestamp[i] * 1000);
      if (date.getTime() < cutoff) continue;
      const open = q.open?.[i] ?? close, high = q.high?.[i] ?? close, low = q.low?.[i] ?? close;
      points.push({
        timestamp: date.toISOString(),
        label: pointLabel(tf, date),
        priceUSD: Number((close * k).toFixed(2)),
        openUSD: Number((open * k).toFixed(2)),
        highUSD: Number((high * k).toFixed(2)),
        lowUSD: Number((low * k).toFixed(2)),
        closeUSD: Number((close * k).toFixed(2)),
        volumeUSD: Math.round((q.volume?.[i] || 0) * 100 * close), // futures contracts x 100 oz x price
      });
    }
    if (points.length < 2) throw new Error(`not enough ${tf} price history`);
    // Keep charts light: at most about 100 points, always including the newest
    if (points.length > 100) {
      const step = Math.ceil(points.length / 100);
      return points.filter((_, i) => (points.length - 1 - i) % step === 0);
    }
    return points;
  });
}

// One timeframe's chart and stats; the newest point is today's live Krugerrand price
async function getTimeframeData(tf: Timeframe, liveKrugerrandUSD: number) {
  const points = (await getHistory(tf)).map((p) => ({ ...p }));
  const last = points[points.length - 1];
  last.priceUSD = last.closeUSD = liveKrugerrandUSD;
  last.highUSD = Math.max(last.highUSD, liveKrugerrandUSD);
  last.lowUSD = Math.min(last.lowUSD, liveKrugerrandUSD);
  const startPriceUSD = points[0].priceUSD;
  const changeAmountUSD = liveKrugerrandUSD - startPriceUSD;
  return {
    timeframe: tf,
    label: HISTORY[tf].label,
    description: `Krugerrand value change over ${tf}`,
    resolution: HISTORY[tf].resolution,
    currentPriceUSD: liveKrugerrandUSD,
    startPriceUSD,
    changeAmountUSD: Number(changeAmountUSD.toFixed(2)),
    changePercent: Number(((changeAmountUSD / startPriceUSD) * 100).toFixed(2)),
    highUSD: Math.max(...points.map((p) => p.highUSD)),
    lowUSD: Math.min(...points.map((p) => p.lowUSD)),
    avgVolumeUSD: Math.round(points.reduce((s, p) => s + p.volumeUSD, 0) / points.length),
    points,
  };
}

// 14-period RSI from the chart's closing prices
function rsi(points: { closeUSD: number }[], period = 14): number {
  if (points.length <= period) return 50;
  let gain = 0, loss = 0;
  for (let i = points.length - period; i < points.length; i++) {
    const diff = points[i].closeUSD - points[i - 1].closeUSD;
    if (diff > 0) gain += diff; else loss -= diff;
  }
  if (loss === 0) return 100;
  return Number((100 - 100 / (1 + gain / loss)).toFixed(1));
}

async function getMarket(tf: Timeframe) {
  const [spot, fx] = await Promise.all([getSpotGold(), getCurrencyRates()]);
  const krugerrandUSD = Number((spot.priceUSD * (1 + KRUGERRAND_PREMIUM_PCT / 100)).toFixed(2));
  const selected = await getTimeframeData(tf, krugerrandUSD);
  return { spot, fx, krugerrandUSD, selected };
}

// ---------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------

// Health Endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

const KRUGERRAND_SPECS = {
  name: "1 oz Gold Krugerrand",
  weightOz: 1.0,
  grossWeightGrams: 33.93,
  fineGoldGrams: 31.1035,
  purityKarat: 22,
  purityPercentage: 91.67,
  diameterMm: 32.77,
  thicknessMm: 2.84,
  mint: "South African Mint / Rand Refinery",
  firstYearMinted: 1967,
  physicalPremiumPercent: KRUGERRAND_PREMIUM_PCT,
};

function pickTimeframe(value: unknown): Timeframe {
  return (TIMEFRAMES as string[]).includes(String(value)) ? (value as Timeframe) : '1D';
}

// Full Krugerrand Market Data & Specs (live prices)
app.get("/api/krugerrand/data", async (req, res) => {
  const tf = pickTimeframe(req.query.timeframe);
  try {
    const [{ spot, fx, krugerrandUSD, selected }, silverUSD, platinumUSD] = await Promise.all([getMarket(tf), getMetalUSD('XAG'), getMetalUSD('XPT')]);

    // Change over every timeframe, for the timeframe buttons (any that can't be loaded are left out)
    const allTimeframesSummary: Record<string, { changePercent: number; changeUSD: number }> = {};
    await Promise.all(TIMEFRAMES.map(async (t) => {
      try {
        const d = t === tf ? selected : await getTimeframeData(t, krugerrandUSD);
        allTimeframesSummary[t] = { changePercent: d.changePercent, changeUSD: d.changeAmountUSD };
      } catch {
        /* that timeframe's history is unavailable right now */
      }
    }));

    res.json({
      spotGoldUSD: Number(spot.priceUSD.toFixed(2)),
      krugerrandUSD,
      premiumPercent: KRUGERRAND_PREMIUM_PCT,
      currencyRates: fx.rates,
      metalsUSD: { silver: silverUSD, platinum: platinumUSD },
      selectedTimeframe: selected,
      allTimeframesSummary,
      sources: {
        spotGold: spot.source,
        spotGoldUpdatedAt: spot.updatedAt,
        exchangeRates: `European Central Bank via frankfurter.dev (${fx.date})`,
        history: "Yahoo Finance, COMEX gold futures (GC=F)",
      },
      specs: KRUGERRAND_SPECS,
    });
  } catch (error) {
    console.error("Live market data unavailable:", error);
    res.status(503).json({ error: "Live gold prices are unavailable right now. Please try again in a minute." });
  }
});

// AI Studio Market Insights endpoint powered by Gemini
app.post("/api/krugerrand/ai-analysis", async (req, res) => {
  const { timeframe = '1D' } = req.body;
  const tf = pickTimeframe(timeframe);

  let market;
  try {
    market = await getMarket(tf);
  } catch (error) {
    console.error("Live market data unavailable:", error);
    return res.status(503).json({ error: "Live gold prices are unavailable right now. Please try again in a minute." });
  }
  const tfData = market.selected;
  const zar = market.fx.rates.ZAR;
  const realRsi = rsi(tfData.points);
  const support = Number(tfData.lowUSD.toFixed(2));
  const resistance = Number(tfData.highUSD.toFixed(2));
  const trend = tfData.changePercent > 1 ? "Uptrend" : tfData.changePercent < -1 ? "Downtrend" : "Sideways";

  if (!aiClient) {
    // Without a GEMINI_API_KEY: the real numbers only, no written AI opinion
    return res.json({
      timeframe,
      sentiment: tfData.changePercent > 1 ? 'Bullish' : tfData.changePercent < -1 ? 'Bearish' : 'Neutral',
      summary: `Over ${tfData.label.toLowerCase()} the 1 oz Krugerrand moved ${tfData.changePercent >= 0 ? '+' : ''}${tfData.changePercent}%, and is now about $${tfData.currentPriceUSD.toLocaleString('en-US')} USD (R${(tfData.currentPriceUSD * zar).toLocaleString('en-ZA', { maximumFractionDigits: 0 })}). Add a GEMINI_API_KEY to get a written AI market analysis.`,
      keyFactors: [
        {
          title: "Gold spot price",
          description: `Gold is at $${market.spot.priceUSD.toFixed(2)} per troy ounce (${market.spot.source}).`,
          impact: tfData.changePercent >= 0 ? "positive" : "negative"
        },
        {
          title: "USD / ZAR exchange rate",
          description: `1 USD = R${zar.toFixed(2)} (European Central Bank, ${market.fx.date}).`,
          impact: "neutral"
        },
        {
          title: "Dealer premium",
          description: `Prices include a typical ${KRUGERRAND_PREMIUM_PCT}% premium over the gold price; real dealer premiums vary.`,
          impact: "neutral"
        }
      ],
      technicalLevels: { rsi: realRsi, supportUSD: support, resistanceUSD: resistance, trend },
      macroOutlook: "No AI outlook without a Gemini API key. The figures above are live market data."
    });
  }

  try {
    const prompt = `You are a Senior Precious Metals & Financial Analyst specializing in the 1 oz South African Krugerrand gold coin.
Analyze the following live market data for timeframe "${timeframe}":
- Current Price: $${tfData.currentPriceUSD} USD
- Start Price: $${tfData.startPriceUSD} USD
- Change over ${timeframe}: ${tfData.changePercent}% ($${tfData.changeAmountUSD} USD)
- Period High: $${tfData.highUSD} USD
- Period Low: $${tfData.lowUSD} USD
- 14-period RSI: ${realRsi}
- Physical Coin Premium over Spot Gold: ${KRUGERRAND_PREMIUM_PCT}%
- Current USD/ZAR Exchange Rate: ${zar.toFixed(2)} ZAR per USD

Provide a professional, concise AI market report in JSON format with key drivers, sentiment, technicals (RSI, support, resistance, trend), and macro outlook.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert precious metals financial analyst. Respond exclusively in structured JSON with keys: sentiment (Bullish|Bearish|Neutral), summary (string), keyFactors (array of objects with title, description, impact), technicalLevels (object with rsi, supportUSD, resistanceUSD, trend), macroOutlook (string).",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({
      timeframe,
      sentiment: parsed.sentiment || (tfData.changePercent >= 0 ? 'Bullish' : 'Bearish'),
      summary: parsed.summary || `The 1 oz Krugerrand moved ${tfData.changePercent}% over ${timeframe}.`,
      keyFactors: parsed.keyFactors || [],
      technicalLevels: parsed.technicalLevels || { rsi: realRsi, supportUSD: support, resistanceUSD: resistance, trend },
      macroOutlook: parsed.macroOutlook || ""
    });
  } catch (error) {
    console.error("Gemini AI Krugerrand Analysis error:", error);
    return res.json({
      timeframe,
      sentiment: tfData.changePercent > 1 ? 'Bullish' : tfData.changePercent < -1 ? 'Bearish' : 'Neutral',
      summary: `The Krugerrand is at $${tfData.currentPriceUSD} USD, ${tfData.changePercent >= 0 ? '+' : ''}${tfData.changePercent}% over ${timeframe}. The AI analysis couldn't be loaded just now.`,
      keyFactors: [],
      technicalLevels: { rsi: realRsi, supportUSD: support, resistanceUSD: resistance, trend },
      macroOutlook: ""
    });
  }
});

// ---------------------------------------------------------
// SERVER BOOTSTRAP & VITE MIDDLEWARE
// ---------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Krugerrand Tracker Server running on http://localhost:${PORT}`);
  });
}

startServer();
