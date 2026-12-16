import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timeframe, Currency, TimeframeData, DataPoint } from './types';
import { Header } from './components/Header';
import { SegmentedControl } from './components/SegmentedControl';
import { KrugerrandChart } from './components/KrugerrandChart';
import { StatsGrid } from './components/StatsGrid';
import { AiStudioDrawer } from './components/AiStudioDrawer';
import { LiveTickerBar } from './components/LiveTickerBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Coins, DollarSign, RefreshCw, Layers } from 'lucide-react';

export default function App() {
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('6M');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [assetMode, setAssetMode] = useState<'krugerrand' | 'gold_spot'>('krugerrand');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);

  // Market Data States
  const [timeframeData, setTimeframeData] = useState<TimeframeData | null>(null);
  const [timeframeSummaries, setTimeframeSummaries] = useState<Record<Timeframe, { changePercent: number; changeUSD: number }> | null>(null);
  const [spotGoldUSD, setSpotGoldUSD] = useState<number>(0); // 0 until live prices arrive
  const [krugerrandUSD, setKrugerrandUSD] = useState<number>(0);
  const [premiumPercent, setPremiumPercent] = useState<number>(3.2);
  const [metalsUSD, setMetalsUSD] = useState<{ silver: number | null; platinum: number | null }>({ silver: null, platinum: null });
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [currencyRates, setCurrencyRates] = useState<Record<Currency, number>>({
    USD: 1.0,
    ZAR: 18.65,
    EUR: 0.92,
    GBP: 0.78,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);

  // Fetch Market Data from Backend Endpoint
  const fetchMarketData = useCallback(async (tf: Timeframe = selectedTimeframe) => {
    try {
      const res = await fetch(`/api/krugerrand/data?timeframe=${tf}`);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();

      setTimeframeData(data.selectedTimeframe);
      setTimeframeSummaries(data.allTimeframesSummary);
      setSpotGoldUSD(data.spotGoldUSD);
      setKrugerrandUSD(data.krugerrandUSD);
      setPremiumPercent(data.premiumPercent);
      setLastUpdated(new Date());
      if (data.metalsUSD) setMetalsUSD(data.metalsUSD);
      if (data.currencyRates) {
        setCurrencyRates(data.currencyRates);
      }
    } catch (err) {
      console.error('Error fetching Krugerrand data:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedTimeframe]);

  useEffect(() => {
    fetchMarketData(selectedTimeframe);
  }, [selectedTimeframe, fetchMarketData]);

  // Automated Real-Time Rate Polling Interval (Every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMarketData(selectedTimeframe);
    }, 30000);

    return () => clearInterval(interval);
  }, [selectedTimeframe, fetchMarketData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchMarketData(selectedTimeframe);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      isDark ? 'bg-[#0a0c10] text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Navigation Header */}
      <Header
        currentCurrency={currency}
        onCurrencyChange={setCurrency}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenAiStudio={() => setIsAiDrawerOpen(true)}
        spotGoldUSD={spotGoldUSD}
        krugerrandUSD={krugerrandUSD}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Hero Heading & Asset Selector */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono">
            <Coins className="w-3.5 h-3.5" />
            <span>SOUTH AFRICAN GOLD BULLION ENGINE</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-300">
            Krugerrand Value Tracker
          </h1>

          {/* Asset Mode Switcher: Kruger Rand Price (Main Default) vs Gold Spot Price */}
          <div className={`flex items-center p-1.5 rounded-2xl border backdrop-blur-xl max-w-md w-full ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-200/80 border-slate-300'
          }`}>
            <button
              onClick={() => setAssetMode('krugerrand')}
              className={`relative flex-1 py-2.5 px-4 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                assetMode === 'krugerrand'
                  ? 'text-amber-300 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Krugerrand Price</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">MAIN</span>
              {assetMode === 'krugerrand' && (
                <motion.div
                  layoutId="activeAssetMode"
                  className="absolute inset-0 bg-amber-500/20 border border-amber-500/40 rounded-xl -z-10 shadow-lg shadow-amber-500/10"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
            </button>

            <button
              onClick={() => setAssetMode('gold_spot')}
              className={`relative flex-1 py-2.5 px-4 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                assetMode === 'gold_spot'
                  ? 'text-cyan-300 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <DollarSign className="w-4 h-4 text-cyan-400" />
              <span>Gold Spot Price</span>
              {assetMode === 'gold_spot' && (
                <motion.div
                  layoutId="activeAssetMode"
                  className="absolute inset-0 bg-cyan-500/20 border border-cyan-500/40 rounded-xl -z-10 shadow-lg shadow-cyan-500/10"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
            </button>
          </div>

          {/* Segmented Control for Timeframe Selection */}
          <SegmentedControl
            selectedTimeframe={selectedTimeframe}
            onSelectTimeframe={(tf) => {
              setSelectedTimeframe(tf);
              setHoveredPoint(null);
            }}
            timeframeSummaries={timeframeSummaries || undefined}
            isDark={isDark}
          />
        </div>

        {/* Core Chart View: Animated Single Timeframe Graph */}
        {isLoading || !timeframeData ? (
          <div className="w-full h-96 rounded-2xl border border-slate-800 flex items-center justify-center p-8 bg-slate-900/50">
            <div className="flex flex-col items-center space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-xs font-mono text-slate-400">Loading Krugerrand motion chart graphics...</p>
            </div>
          </div>
        ) : (
          <div className="w-full">
            <KrugerrandChart
              data={timeframeData}
              currency={currency}
              currencyRates={currencyRates}
              isDark={isDark}
              assetMode={assetMode}
              onHoverPoint={setHoveredPoint}
            />
          </div>
        )}

        {/* Stats Metrics Grid */}
        {timeframeData && (
          <StatsGrid
            data={timeframeData}
            currency={currency}
            currencyRates={currencyRates}
            premiumPercent={premiumPercent}
            spotGoldUSD={spotGoldUSD}
            isDark={isDark}
          />
        )}
      </main>

      {/* AI Market Studio Drawer */}
      <AiStudioDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        selectedTimeframe={selectedTimeframe}
        currency={currency}
        currencyRates={currencyRates}
        krugerrandUSD={krugerrandUSD}
        isDark={isDark}
      />

      {/* Offline Connectivity Notification */}
      <OfflineIndicator />

      {/* Ticker Bar at Bottom */}
      <LiveTickerBar
        metalsUSD={metalsUSD}
        spotGoldUSD={spotGoldUSD}
        krugerrandUSD={krugerrandUSD}
        currency={currency}
        currencyRates={currencyRates}
        isDark={isDark}
      />
    </div>
  );
}
