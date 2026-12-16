export type Timeframe = '1D' | '5D' | '30D' | '6M' | '1Y' | '5Y' | '25Y';

export type Currency = 'USD' | 'ZAR' | 'EUR' | 'GBP';

export interface DataPoint {
  timestamp: string;
  label: string;
  priceUSD: number;
  openUSD: number;
  highUSD: number;
  lowUSD: number;
  closeUSD: number;
  volumeUSD: number;
}

export interface TimeframeData {
  timeframe: Timeframe;
  label: string;
  description: string;
  resolution: string;
  currentPriceUSD: number;
  startPriceUSD: number;
  changeAmountUSD: number;
  changePercent: number;
  highUSD: number;
  lowUSD: number;
  avgVolumeUSD: number;
  points: DataPoint[];
}

export interface KrugerrandSpecs {
  name: string;
  weightOz: number;
  grossWeightGrams: number;
  fineGoldGrams: number;
  purityKarat: number;
  purityPercentage: number;
  diameterMm: number;
  thicknessMm: number;
  mint: string;
  firstYearMinted: number;
  physicalPremiumPercent: number;
}

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  name: string;
  rateToUSD: number; // e.g. ZAR = 18.65 means 1 USD = 18.65 ZAR
  locale: string;
}

export interface AiMarketAnalysis {
  timeframe: Timeframe;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  summary: string;
  keyFactors: {
    title: string;
    description: string;
    impact: 'positive' | 'negative' | 'neutral';
  }[];
  technicalLevels: {
    rsi: number;
    supportUSD: number;
    resistanceUSD: number;
    trend: string;
  };
  macroOutlook: string;
}
