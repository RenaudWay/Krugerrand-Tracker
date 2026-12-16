import React, { useState, useEffect } from 'react';
import { Currency } from '../types';
import { formatPrice } from '../utils/formatters';
import { TrendingUp, Coins, DollarSign, Globe2, Radio } from 'lucide-react';

interface LiveTickerBarProps {
  metalsUSD: { silver: number | null; platinum: number | null };
  spotGoldUSD: number;
  krugerrandUSD: number;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  isDark: boolean;
}

export const LiveTickerBar: React.FC<LiveTickerBarProps> = ({
  spotGoldUSD,
  krugerrandUSD,
  currency,
  currencyRates,
  isDark,
  metalsUSD,
}) => {
  const show = (v: number | null | undefined, prefix: string) => (v ? `${prefix}${v.toFixed(2)}` : '—');

  return (
    <div className={`w-full border-t py-2.5 px-4 overflow-hidden text-xs font-mono transition-colors duration-300 ${
      isDark ? 'bg-[#090b0e] border-slate-800/80 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Ticker Items */}
        <div className="flex flex-wrap items-center space-x-6">
          <div className="flex items-center space-x-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="font-bold text-slate-300">MARKETS:</span>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500">Gold Spot:</span>
            <span className="font-bold text-amber-400">{show(spotGoldUSD, '$')}</span>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500">Silver Spot:</span>
            <span className="font-bold text-slate-200">{show(metalsUSD.silver, '$')}</span>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500">Platinum:</span>
            <span className="font-bold text-slate-200">{show(metalsUSD.platinum, '$')}</span>
          </div>

          <div className="flex items-center space-x-1.5 hidden sm:flex">
            <span className="text-slate-500">USD/ZAR:</span>
            <span className="font-bold text-cyan-400">{show(currencyRates.ZAR, 'R')}</span>
          </div>
        </div>

        {/* Right Info Badge */}
        <div className="text-[11px] text-slate-500 flex items-center space-x-2">
          <span>South African Mint Standard</span>
          <span>•</span>
          <span className="text-amber-400/80">31.1035g Fine Gold</span>
        </div>
      </div>
    </div>
  );
};
