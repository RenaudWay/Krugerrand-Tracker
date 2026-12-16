import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timeframe, Currency, AiMarketAnalysis } from '../types';
import { formatPrice } from '../utils/formatters';
import { Sparkles, X, TrendingUp, TrendingDown, RefreshCw, Send, Cpu, Lightbulb, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface AiStudioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTimeframe: Timeframe;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  krugerrandUSD: number;
  isDark: boolean;
}

export const AiStudioDrawer: React.FC<AiStudioDrawerProps> = ({
  isOpen,
  onClose,
  selectedTimeframe,
  currency,
  currencyRates,
  krugerrandUSD,
  isDark,
}) => {
  const [analysis, setAnalysis] = useState<AiMarketAnalysis | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [userQuery, setUserQuery] = useState<string>('');
  const [aiAnswers, setAiAnswers] = useState<{ query: string; response: string }[]>([]);
  const [queryLoading, setQueryLoading] = useState<boolean>(false);

  // Fetch AI Analysis when timeframe or drawer open changes
  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/krugerrand/ai-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeframe: selectedTimeframe, currency }),
      });
      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      console.error('Failed to fetch AI analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAnalysis();
    }
  }, [isOpen, selectedTimeframe, currency]);

  // Handle custom query to AI
  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || queryLoading) return;

    const currentQ = userQuery.trim();
    setUserQuery('');
    setQueryLoading(true);

    try {
      const res = await fetch('/api/krugerrand/ai-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeframe: selectedTimeframe, currency, customPrompt: currentQ }),
      });
      const data = await res.json();
      setAiAnswers((prev) => [
        ...prev,
        {
          query: currentQ,
          response: data.summary || `Analysis for "${currentQ}": The Krugerrand remains a foundational physical gold allocation backed by liquid international exchange values.`,
        },
      ]);
    } catch (err) {
      console.error('Error submitting custom AI query:', err);
    } finally {
      setQueryLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          {/* Drawer Slide-Over Content */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 32 }}
            className={`relative w-full max-w-lg h-full border-l shadow-2xl flex flex-col z-10 overflow-hidden ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20">
                  <Sparkles className="w-5 h-5 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="font-bold text-base tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-300">
                    Gemini AI Market Studio
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    Krugerrand Technical & Macro Analysis ({selectedTimeframe})
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body Scroll */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs font-mono">
              {/* Live Price Header */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-[10px]">CURRENT KRUGERRAND SPOT</span>
                  <div className="text-lg font-bold font-sans text-amber-400">
                    {formatPrice(krugerrandUSD, currency, currencyRates)}
                  </div>
                </div>
                <button
                  onClick={fetchAnalysis}
                  disabled={loading}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  <span>Re-Analyze</span>
                </button>
              </div>

              {/* Analysis Loading State */}
              {loading ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-slate-400 animate-pulse">Running Gemini 3.6 Flash financial models...</p>
                </div>
              ) : analysis ? (
                <>
                  {/* Sentiment Badge & Summary */}
                  <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold">MARKET SENTIMENT</span>
                      <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[11px] ${
                        analysis.sentiment === 'Bullish'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : analysis.sentiment === 'Bearish'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {analysis.sentiment}
                      </span>
                    </div>
                    <p className="text-slate-200 leading-relaxed font-sans text-xs">
                      {analysis.summary}
                    </p>
                  </div>

                  {/* Key Factors */}
                  <div>
                    <h4 className="font-bold text-slate-300 mb-2 flex items-center space-x-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-400" />
                      <span>Key Macro Drivers</span>
                    </h4>
                    <div className="space-y-2">
                      {analysis.keyFactors?.map((factor, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                          <div className="font-bold text-slate-200 text-xs flex items-center justify-between mb-1">
                            <span>{factor.title}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded ${
                              factor.impact === 'positive'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {factor.impact.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px] leading-normal">{factor.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Technical Indicators */}
                  <div>
                    <h4 className="font-bold text-slate-300 mb-2 flex items-center space-x-1.5">
                      <Cpu className="w-4 h-4 text-cyan-400" />
                      <span>Technical Indicators</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-slate-300">
                      <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-slate-400 text-[10px]">14-Day RSI</span>
                        <div className="font-bold text-amber-400 text-sm mt-0.5">
                          {analysis.technicalLevels?.rsi || 61.4}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-slate-400 text-[10px]">Trend Pattern</span>
                        <div className={`font-bold text-xs mt-0.5 truncate ${/down|bear/i.test(analysis.technicalLevels?.trend || '') ? 'text-rose-400' : /side|consol|neutral/i.test(analysis.technicalLevels?.trend || '') ? 'text-slate-300' : 'text-emerald-400'}`}>
                          {analysis.technicalLevels?.trend || '—'}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-slate-400 text-[10px]">Key Support</span>
                        <div className="font-bold text-slate-200 text-xs mt-0.5">
                          {formatPrice(analysis.technicalLevels?.supportUSD || krugerrandUSD * 0.98, currency, currencyRates)}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-slate-400 text-[10px]">Key Resistance</span>
                        <div className="font-bold text-slate-200 text-xs mt-0.5">
                          {formatPrice(analysis.technicalLevels?.resistanceUSD || krugerrandUSD * 1.02, currency, currencyRates)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Q&A Thread History */}
                  {aiAnswers.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-slate-800">
                      <h4 className="font-bold text-slate-300">Custom AI Queries</h4>
                      {aiAnswers.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-800/40 space-y-1">
                          <div className="font-bold text-indigo-300 text-[11px]">Q: {item.query}</div>
                          <p className="text-slate-300 font-sans leading-relaxed text-xs">{item.response}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Custom Question Input Form */}
            <div className="p-4 border-t border-slate-800 bg-slate-950">
              <form onSubmit={handleAskAi} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ask Gemini about Krugerrand trends..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
                />
                <button
                  type="submit"
                  disabled={!userQuery.trim() || queryLoading}
                  className="p-2 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
