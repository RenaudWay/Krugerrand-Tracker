import React from 'react';
import { TimeframeData, Currency } from '../types';
import { formatPrice, formatChangeAmount, formatPercent, formatCompactNumber } from '../utils/formatters';
import { ShieldCheck, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Coins, DollarSign, Activity, Percent } from 'lucide-react';

interface StatsGridProps {
  data: TimeframeData;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  premiumPercent: number;
  spotGoldUSD: number;
  isDark: boolean;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  data,
  currency,
  currencyRates,
  premiumPercent,
  spotGoldUSD,
  isDark,
}) => {
  const isPositive = data.changePercent >= 0;

  const cardStyle = `p-4 rounded-2xl border transition-all duration-300 backdrop-blur-xl ${
    isDark
      ? 'bg-slate-900/80 border-slate-800/90 hover:border-slate-700 hover:bg-slate-850'
      : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm'
  }`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {/* Card 1: Krugerrand Value vs Raw Spot */}
      <div className={cardStyle}>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span className="flex items-center space-x-1">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>1 OZ KRUGERRAND</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold text-[10px]">
            +{premiumPercent}% Premium
          </span>
        </div>

        <div className="text-2xl font-bold font-sans tracking-tight text-amber-400 mb-1">
          {formatPrice(data.currentPriceUSD, currency, currencyRates)}
        </div>

        <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
          <span>Raw Gold Spot:</span>
          <span className="font-semibold">{formatPrice(spotGoldUSD, currency, currencyRates)}</span>
        </div>
      </div>

      {/* Card 2: Selected Period Change */}
      <div className={cardStyle}>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span className="flex items-center space-x-1">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>{data.timeframe} RETURN</span>
          </span>
          <span className={`flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded ${
            isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
          }`}>
            {isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
            {formatPercent(data.changePercent)}
          </span>
        </div>

        <div className={`text-2xl font-bold font-sans tracking-tight mb-1 ${
          isPositive ? 'text-emerald-400' : 'text-rose-400'
        }`}>
          {formatChangeAmount(data.changeAmountUSD, currency, currencyRates)}
        </div>

        <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
          <span>Period Start:</span>
          <span className="font-semibold">{formatPrice(data.startPriceUSD, currency, currencyRates)}</span>
        </div>
      </div>

      {/* Card 3: Period High & Low */}
      <div className={cardStyle}>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span className="flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>PERIOD RANGE</span>
          </span>
          <span className="text-[10px] text-slate-400">High / Low</span>
        </div>

        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-emerald-400 font-semibold flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" /> High:
            </span>
            <span className="font-bold font-sans text-sm text-slate-100">{formatPrice(data.highUSD, currency, currencyRates)}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-rose-400 font-semibold flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5" /> Low:
            </span>
            <span className="font-bold font-sans text-sm text-slate-100">{formatPrice(data.lowUSD, currency, currencyRates)}</span>
          </div>
        </div>
      </div>

      {/* Card 4: Currency & Dealer Liquidity */}
      <div className={cardStyle}>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>PHYSICAL COIN SPECS</span>
          </span>
          <span className="text-[10px] text-indigo-300 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded">
            22-Karat Gold
          </span>
        </div>

        <div className="text-xs font-mono space-y-1 text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-400">Fine Gold:</span>
            <span className="font-bold">31.1035 g (1.0 oz)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">USD / ZAR Rate:</span>
            <span className="font-bold">R{(currencyRates.ZAR || 18.65).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Purity (Au):</span>
            <span className="font-bold text-amber-400">91.67% (+8.33% Cu)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
