import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Coins, Award, Globe2, Shield, Info, ExternalLink } from 'lucide-react';

interface CoinSpecsCardProps {
  isDark: boolean;
  krugerrandUSD: number;
}

export const CoinSpecsCard: React.FC<CoinSpecsCardProps> = ({ isDark, krugerrandUSD }) => {
  const [activeSide, setActiveSide] = useState<'obverse' | 'reverse'>('reverse');

  return (
    <div className={`p-6 rounded-3xl border transition-all duration-300 backdrop-blur-xl ${
      isDark
        ? 'bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950/90 border-slate-800'
        : 'bg-gradient-to-br from-white via-slate-50 to-amber-50/30 border-slate-200 shadow-md'
    }`}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Column: Interactive Coin Visualizer */}
        <div className="md:col-span-5 flex flex-col items-center justify-center relative">
          <div className="relative group cursor-pointer" onClick={() => setActiveSide(activeSide === 'reverse' ? 'obverse' : 'reverse')}>
            {/* Glowing Golden Aura behind the Coin */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-amber-500/20 via-yellow-400/30 to-amber-600/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500" />

            {/* Simulated 3D Coin Body */}
            <motion.div
              key={activeSide}
              initial={{ rotateY: -90, opacity: 0.5 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-1 bg-gradient-to-tr from-yellow-600 via-amber-300 to-yellow-500 shadow-2xl shadow-amber-500/30 border-4 border-amber-300/60 flex items-center justify-center overflow-hidden"
            >
              {/* Metallic Radial Grain Shimmer */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.4),transparent_60%)] pointer-events-none" />

              {/* Coin Edge Ridge Texture */}
              <div className="w-full h-full rounded-full border-2 border-dashed border-amber-600/40 p-3 flex flex-col items-center justify-center text-center bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-400 text-slate-950 select-none">
                {activeSide === 'reverse' ? (
                  <>
                    <div className="text-[11px] font-bold tracking-widest uppercase font-mono">KRUGERRAND</div>
                    {/* Springbok Symbol Placeholder Art */}
                    <div className="my-1.5 p-2 rounded-full bg-amber-300/30 border border-amber-200/50">
                      <Coins className="w-10 h-10 text-slate-950 animate-pulse" />
                    </div>
                    <div className="text-[10px] font-mono font-extrabold uppercase">1 OZ FINE GOLD</div>
                    <div className="text-[9px] font-mono tracking-wider font-semibold">FYNGOUD 1 OZ</div>
                  </>
                ) : (
                  <>
                    <div className="text-[11px] font-bold tracking-widest uppercase font-mono">SUID-AFRIKA</div>
                    <div className="my-1.5 p-2 rounded-full bg-amber-300/30 border border-amber-200/50">
                      <Award className="w-10 h-10 text-slate-950" />
                    </div>
                    <div className="text-[10px] font-mono font-extrabold uppercase">SOUTH AFRICA</div>
                    <div className="text-[9px] font-mono tracking-wider">1967 • ESTABLISHED</div>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          <div className="mt-3 flex items-center space-x-2 text-xs font-mono text-slate-400">
            <span className="text-amber-400">Tap Coin to Flip Side</span>
            <span>•</span>
            <span className="capitalize text-slate-300 font-semibold">{activeSide} Side</span>
          </div>
        </div>

        {/* Right Column: Krugerrand Specifications & Advantages */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                WORLD'S MOST TRADED COIN
              </span>
              <span className="text-xs font-mono text-slate-400">Minted by Rand Refinery</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-amber-400">
              1 oz South African Krugerrand
            </h2>
            <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Introduced in 1967, the Krugerrand revolutionized retail gold ownership. It contains exactly 1 troy ounce (31.1035 grams) of pure gold blended with 8.33% copper to create a durable 22-karat alloy resistant to scratches and wear.
            </p>
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <div className="text-slate-400 text-[10px]">Purity</div>
              <div className="font-bold text-slate-100 mt-0.5">22 Karat (91.67%)</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <div className="text-slate-400 text-[10px]">Gross Weight</div>
              <div className="font-bold text-slate-100 mt-0.5">33.93 grams</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <div className="text-slate-400 text-[10px]">Diameter / Thickness</div>
              <div className="font-bold text-slate-100 mt-0.5">32.77mm x 2.84mm</div>
            </div>
          </div>

          {/* Value Feature Highlights */}
          <div className="flex flex-wrap gap-4 text-xs font-mono pt-1 border-t border-slate-800/60">
            <div className="flex items-center space-x-1.5 text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
              <span>Durable 22K Alloy</span>
            </div>
            <div className="flex items-center space-x-1.5 text-cyan-400">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Universal Bullion Liquidity</span>
            </div>
            <div className="flex items-center space-x-1.5 text-amber-400">
              <Info className="w-3.5 h-3.5" />
              <span>Legal Tender Status</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
