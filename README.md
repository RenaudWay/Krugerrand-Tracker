# Krugerrand Value Tracker

A web app that shows the **live** value of a **1 oz gold Krugerrand** with smooth animated charts, timeframes from one day to 25 years, conversion to **USD, ZAR, EUR and GBP**, the coin's specifications, and an optional **AI market analysis** written by Google Gemini. It can be installed on a phone or computer as an app (PWA).

Built with React, Vite, Tailwind, Recharts and Express, first made in Google AI Studio.

## Where the prices come from

All live, from free sources that need no API key:

- **Gold price:** the spot price per troy ounce from [gold-api.com](https://gold-api.com), checked every minute.
- **Silver and platinum (ticker bar):** also from gold-api.com.
- **Exchange rates (USD, ZAR, EUR, GBP):** the European Central Bank's daily rates, through [Frankfurter](https://frankfurter.dev).
- **Charts (1 day to 25 years):** real price history of COMEX gold futures (GC=F) from Yahoo Finance's public chart data. The newest point on every chart is today's live price.

A Krugerrand contains exactly 1 troy ounce of gold, so its value is the gold price plus a dealer premium. The app adds a typical **3.2% premium** (set in `server.ts`); what dealers really charge varies.

The server keeps each answer for a short time, and keeps showing the last good figures if a source is briefly down. Yahoo's chart data is unofficial and could change without notice. Prices are for information only, not financial advice.

## Setup

You need **Node.js 20 or later**.

```bash
npm install
```

The prices need no setup. For the optional written AI analysis, make a file called `.env` in this folder with your own Gemini API key (get one free at https://aistudio.google.com/apikey):

```
GEMINI_API_KEY="your key here"
```

Keep that file private: the `.gitignore` already leaves it out. Without a key, everything else still works, and the analysis panel shows the real figures (RSI, high, low, trend) without a written opinion.

## Run

```bash
npm run dev
```

Then open http://localhost:3000.

To build it for hosting: `npm run build`, then `npm start`.

## Licence

Krugerrand Tracker is free software: you can use, share and change it under the terms of the **GNU General Public License v3 or later**. See [LICENSE](LICENSE). If you share a changed version, you share its source code too.

It comes with **no warranty**, as the licence explains.

Made by RenaudWay Corp, with Google AI Studio.
