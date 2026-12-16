import React from 'react';
import { motion } from 'motion/react';
import { Currency } from '../types';
import { CURRENCY_MAP } from '../utils/formatters';
import { Sparkles, Coins, RefreshCw, Sun, Moon, Cpu } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentCurrency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAiStudio: () => void;
  spotGoldUSD: number;
  krugerrandUSD: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCurrency,
  onCurrencyChange,
  isDark,
  onToggleTheme,
  onOpenAiStudio,
  spotGoldUSD,
  krugerrandUSD,
  isRefreshing,
  onRefresh,
}) => {
  const currencies: Currency[] = ['USD', 'ZAR', 'EUR', 'GBP'];

  return (
    <header className={`border-b transition-colors duration-200 sticky top-0 z-30 backdrop-blur-md ${
      isDark ? 'bg-[#0b0d12]/90 border-slate-800/80 text-slate-100' : 'bg-white/90 border-slate-200 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left Branding */}
        <div className="flex items-center space-x-3">
          <div className="relative group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 p-0.5 shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Coins className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="absolute -inset-1 bg-amber-500/20 rounded-xl blur-md opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
                KRUGERRAND
              </h1>
              <span className="text-[10px] uppercase font-mono tracking-widest px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold">
                Studio
              </span>
            </div>
            <p className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              1 OZ GOLD VALUE TRACKER
            </p>
          </div>
        </div>

        {/* Center Live Indicator */}
        <div className="hidden md:flex items-center space-x-3 px-3 py-1.5 rounded-full bg-slate-800/40 border border-slate-700/50 text-xs font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
            LIVE FEED: <span className="text-amber-400 font-semibold">{spotGoldUSD ? `$${spotGoldUSD.toLocaleString()}` : '…'}</span> SPOT
          </span>
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`p-1 hover:text-amber-400 transition-colors ${isRefreshing ? 'animate-spin text-amber-400' : 'text-slate-400'}`}
            title="Refresh Live Data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Currency Segmented Control */}
          <div className={`flex items-center p-1 rounded-lg border text-xs font-medium ${
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}>
            {currencies.map((curr) => {
              const active = currentCurrency === curr;
              return (
                <button
                  key={curr}
                  onClick={() => onCurrencyChange(curr)}
                  className={`relative px-2.5 py-1 rounded-md transition-colors z-10 font-mono ${
                    active
                      ? 'text-amber-300 font-bold'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {curr}
                  {active && (
                    <motion.div
                      layoutId="activeCurrency"
                      className="absolute inset-0 bg-amber-500/20 border border-amber-500/40 rounded-md -z-10 shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* AI Insights Button */}
          <button
            onClick={onOpenAiStudio}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-md shadow-cyan-500/10 transition-all hover:shadow-cyan-500/25 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200 animate-pulse" />
            <span className="hidden sm:inline font-semibold">AI Insights</span>
          </button>

          {/* Android / Phone Install Button */}
          <PWAInstallButton isDark={isDark} />

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-lg border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};
