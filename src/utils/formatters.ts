import { Currency, CurrencyConfig } from "../types";

export const CURRENCY_MAP: Record<Currency, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    rateToUSD: 1.0,
    locale: 'en-US',
  },
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    rateToUSD: 18.65,
    locale: 'en-ZA',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rateToUSD: 0.92,
    locale: 'de-DE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    rateToUSD: 0.78,
    locale: 'en-GB',
  },
};

export function formatPrice(
  amountInUSD: number,
  currency: Currency = 'USD',
  rates?: Record<Currency, number>,
  showDecimals: boolean = true
): string {
  const rate = rates?.[currency] ?? CURRENCY_MAP[currency].rateToUSD;
  const config = CURRENCY_MAP[currency];
  const converted = amountInUSD * rate;

  if (currency === 'ZAR') {
    // For ZAR, price is often in tens of thousands (e.g. R56,580)
    return `${config.symbol}${converted.toLocaleString(config.locale, {
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    })}`;
  }

  return `${config.symbol}${converted.toLocaleString(config.locale, {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })}`;
}

export function formatChangeAmount(
  amountInUSD: number,
  currency: Currency = 'USD',
  rates?: Record<Currency, number>
): string {
  const rate = rates?.[currency] ?? CURRENCY_MAP[currency].rateToUSD;
  const config = CURRENCY_MAP[currency];
  const converted = amountInUSD * rate;
  const sign = converted >= 0 ? '+' : '';

  return `${sign}${config.symbol}${Math.abs(converted).toLocaleString(config.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPercent(percent: number): string {
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
}
