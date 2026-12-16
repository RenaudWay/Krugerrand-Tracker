import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Timeframe } from '../types';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';

interface SegmentedControlProps {
  selectedTimeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  timeframeSummaries?: Record<Timeframe, { changePercent: number; changeUSD: number }>;
  isDark: boolean;
}

const TIMEFRAME_CONFIG: { id: Timeframe; label: string; fullLabel: string; keyHint: string }[] = [
  { id: '1D', label: '1D', fullLabel: '24-Hour Daily Change', keyHint: '1' },
  { id: '5D', label: '5D', fullLabel: '5-Day Trend', keyHint: '2' },
  { id: '30D', label: '30D', fullLabel: '30-Day Monthly Trend', keyHint: '3' },
  { id: '6M', label: '6M', fullLabel: '6-Month Medium Term', keyHint: '4' },
  { id: '1Y', label: '1Y', fullLabel: '1-Year Annual Performance', keyHint: '5' },
  { id: '5Y', label: '5Y', fullLabel: '5-Year Long Term Horizon', keyHint: '6' },
  { id: '25Y', label: '25Y', fullLabel: '25-Year Secular Horizon', keyHint: '7' },
];

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  selectedTimeframe,
  onSelectTimeframe,
  timeframeSummaries,
  isDark,
}) => {
  // Listen for keyboard number shortcuts 1-6
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= TIMEFRAME_CONFIG.length) {
        onSelectTimeframe(TIMEFRAME_CONFIG[idx - 1].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectTimeframe]);

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-4xl">
        {/* Outer Container with Studio Glass Border */}
        <div className={`p-1.5 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-300 ${
          isDark
            ? 'bg-slate-900/90 border-slate-800 shadow-cyan-950/20'
            : 'bg-white/95 border-slate-200/90 shadow-slate-200/60'
        }`}>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 relative">
            {TIMEFRAME_CONFIG.map((tf) => {
              const active = selectedTimeframe === tf.id;
              const summary = timeframeSummaries?.[tf.id];
              const isPositive = (summary?.changePercent ?? 0) >= 0;

              return (
                <button
                  key={tf.id}
                  onClick={() => onSelectTimeframe(tf.id)}
                  className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all duration-200 text-xs font-mono group cursor-pointer focus:outline-none ${
                    active
                      ? isDark
                        ? 'text-white font-bold'
                        : 'text-slate-900 font-bold'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/70'
                  }`}
                  title={`${tf.fullLabel} (Press '${tf.keyHint}')`}
                >
                  {/* Primary Label & Shortcut */}
                  <div className="flex items-center space-x-1 mb-0.5">
                    <span className="text-sm font-semibold tracking-wider font-sans">{tf.label}</span>
                    <span className={`text-[10px] opacity-40 group-hover:opacity-100 transition-opacity font-mono px-1 rounded ${
                      isDark ? 'bg-slate-800' : 'bg-slate-200'
                    }`}>
                      {tf.keyHint}
                    </span>
                  </div>

                  {/* Percentage Change Badge */}
                  {summary && (
                    <div className={`flex items-center text-xs sm:text-sm font-bold font-mono px-2 py-0.5 mt-0.5 rounded-md transition-all ${
                      isPositive
                        ? 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30'
                        : 'text-rose-400 bg-rose-500/15 border border-rose-500/30'
                    }`}>
                      {isPositive ? (
                        <TrendingUp className="w-3.5 h-3.5 mr-1 shrink-0" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 mr-1 shrink-0" />
                      )}
                      <span>
                        {isPositive ? '+' : ''}{summary.changePercent.toFixed(1)}%
                      </span>
                    </div>
                  )}

                  {/* Active Motion Indicator */}
                  {active && (
                    <motion.div
                      layoutId="activeSegmentedControl"
                      className={`absolute inset-0 rounded-xl -z-10 shadow-lg ${
                        isDark
                          ? 'bg-gradient-to-b from-slate-800 to-slate-850 border border-slate-700/80 shadow-cyan-500/10 ring-1 ring-cyan-500/30'
                          : 'bg-white border border-slate-300 shadow-slate-300 ring-1 ring-amber-500/40'
                      }`}
                      transition={{
                        type: 'spring',
                        stiffness: 450,
                        damping: 32,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Period Meta Bar */}
        <div className="flex items-center justify-between px-3 mt-2 text-[11px] font-mono">
          <div className="flex items-center space-x-1.5 text-slate-400">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>
              Active Period: <strong className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                {TIMEFRAME_CONFIG.find((t) => t.id === selectedTimeframe)?.fullLabel}
              </strong>
            </span>
          </div>
          <div className="hidden sm:block text-slate-500 text-[10px]">
            Use keys [1] - [7] to switch timeframes
          </div>
        </div>
      </div>
    </div>
  );
};
