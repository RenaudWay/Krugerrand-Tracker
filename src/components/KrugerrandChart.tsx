import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TimeframeData, Currency, DataPoint } from '../types';
import { formatPrice, formatChangeAmount, formatPercent, formatCompactNumber } from '../utils/formatters';
import { generateSmoothSvgPath, Point2D } from '../utils/svgPaths';
import { TrendingUp, TrendingDown, Maximize2, Activity, Layers, Crosshair, BarChart2 } from 'lucide-react';

interface KrugerrandChartProps {
  data: TimeframeData;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  isDark: boolean;
  assetMode?: 'krugerrand' | 'gold_spot';
  onHoverPoint?: (point: DataPoint | null) => void;
}

export const KrugerrandChart: React.FC<KrugerrandChartProps> = ({
  data,
  currency,
  currencyRates,
  isDark,
  assetMode = 'krugerrand',
  onHoverPoint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 420 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [chartMode, setChartMode] = useState<'line' | 'bars'>('line');
  const [showExtremes, setShowExtremes] = useState(true);

  // Measure container dimensions with ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setDimensions({
            width: Math.max(320, entry.contentRect.width),
            height: entry.contentRect.width < 640 ? 320 : 420,
          });
        }
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Calculate price multiplier if assetMode is 'gold_spot' vs 'krugerrand'
  // Data comes in Krugerrand value (Spot + 3.2% premium). If gold_spot, scale down to spot price.
  const priceMultiplier = assetMode === 'gold_spot' ? (1 / 1.032) : 1;

  // Is current timeframe positive or negative?
  const isPositive = data.changePercent >= 0;

  // Extract raw Y coordinates (USD price) for SVG path generation
  const rawPoints: Point2D[] = useMemo(() => {
    return data.points.map((p, idx) => ({ x: idx, y: p.priceUSD * priceMultiplier }));
  }, [data, priceMultiplier]);

  // Generate SVG path strings
  const padding = { top: 40, right: 65, bottom: 55, left: 65 };
  const { pathD, areaD, normalizedPoints } = useMemo(() => {
    return generateSmoothSvgPath(rawPoints, dimensions.width, dimensions.height, padding);
  }, [rawPoints, dimensions]);

  // Hovered Data Point
  const activePoint = hoveredIdx !== null ? data.points[hoveredIdx] : null;
  const activeNormalizedPoint = hoveredIdx !== null ? normalizedPoints[hoveredIdx] : null;

  // Find min and max points for extreme markers
  const { minPointIdx, maxPointIdx } = useMemo(() => {
    let minIdx = 0;
    let maxIdx = 0;
    data.points.forEach((p, idx) => {
      if (p.priceUSD < data.points[minIdx].priceUSD) minIdx = idx;
      if (p.priceUSD > data.points[maxIdx].priceUSD) maxIdx = idx;
    });
    return { minPointIdx: minIdx, maxPointIdx: maxIdx };
  }, [data]);

  // Handle Mouse / Touch Scrubber
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>) => {
    if (!containerRef.current || normalizedPoints.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();

    let clientX = 0;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
    } else if ('clientX' in e) {
      clientX = e.clientX;
    }

    const mouseX = clientX - rect.left;

    // Find closest normalized point by X distance
    let closestIdx = 0;
    let minDistance = Infinity;

    normalizedPoints.forEach((p, idx) => {
      const dist = Math.abs(p.x - mouseX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setHoveredIdx(closestIdx);
    onHoverPoint?.(data.points[closestIdx]);
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
    onHoverPoint?.(null);
  };

  // Color theme definitions
  const strokeColor = isPositive ? '#10b981' : '#f43f5e'; // Emerald or Rose
  const glowGradientId = `chartGlowGradient_${data.timeframe}_${isPositive ? 'pos' : 'neg'}`;
  const areaGradientId = `chartAreaGradient_${data.timeframe}_${isPositive ? 'pos' : 'neg'}`;

  // Current displayed values (scaled by priceMultiplier)
  const rawDisplayPrice = activePoint ? activePoint.priceUSD : data.currentPriceUSD;
  const displayPriceUSD = rawDisplayPrice * priceMultiplier;
  const rawStartPrice = data.startPriceUSD * priceMultiplier;
  const displayChangeUSD = displayPriceUSD - rawStartPrice;
  const displayChangePct = ((displayPriceUSD - rawStartPrice) / rawStartPrice) * 100;

  return (
    <div className="w-full flex flex-col space-y-3">
      {/* Dynamic Header Badge: Enlarged Prominent Change Box replacing the static white price text */}
      <div className={`p-4 rounded-2xl border backdrop-blur-xl transition-colors duration-300 ${
        isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/90 border-slate-200'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 mb-1.5">
              <span className="font-bold text-slate-200">
                {assetMode === 'krugerrand' ? 'KRUGERRAND 1 OZ' : 'GOLD SPOT 1 OZ'} ({currency})
              </span>
              <span>•</span>
              <span className="text-amber-400 font-semibold">{data.resolution}</span>
              {activePoint && (
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold">
                  SCRUBBING: {activePoint.label} ({formatPrice(displayPriceUSD, currency, currencyRates)})
                </span>
              )}
            </div>

            {/* Prominent Large Green/Red Change Box (Moved over to left, filling the space) */}
            <div className="flex items-center space-x-3 mt-1">
              <div className={`inline-flex items-center px-5 py-2.5 rounded-2xl text-xl sm:text-3xl font-extrabold font-mono transition-all border ${
                displayChangePct >= 0
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-lg shadow-emerald-500/10'
                  : 'bg-rose-500/15 text-rose-400 border-rose-500/40 shadow-lg shadow-rose-500/10'
              }`}>
                {displayChangePct >= 0 ? (
                  <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 mr-2.5 shrink-0" />
                ) : (
                  <TrendingDown className="w-6 h-6 sm:w-8 sm:h-8 mr-2.5 shrink-0" />
                )}
                <span>{formatChangeAmount(displayChangeUSD, currency, currencyRates)}</span>
                <span className="ml-2 text-lg sm:text-2xl font-bold opacity-90">({formatPercent(displayChangePct)})</span>
              </div>
            </div>
          </div>

          {/* Quick Graph View Toggles */}
          <div className="flex items-center space-x-2 text-xs font-mono">
            <div className={`p-1 rounded-lg border flex items-center space-x-1 ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}>
              <button
                onClick={() => setChartMode('line')}
                className={`px-2.5 py-1 rounded-md transition-colors ${chartMode === 'line' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold' : 'hover:text-slate-200'}`}
                title="Crisp Vector Line"
              >
                <Crosshair className="w-3.5 h-3.5 inline mr-1" />
                Line
              </button>
              <button
                onClick={() => setChartMode('bars')}
                className={`px-2.5 py-1 rounded-md transition-colors ${chartMode === 'bars' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold' : 'hover:text-slate-200'}`}
                title="Volume Bar Overlay"
              >
                <BarChart2 className="w-3.5 h-3.5 inline mr-1" />
                Bars
              </button>
            </div>

            <button
              onClick={() => setShowExtremes(!showExtremes)}
              className={`p-2 rounded-lg border transition-colors ${
                showExtremes
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-500'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
              title="Toggle High/Low Period Labels"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Motion Graph Container */}
      <div
        ref={containerRef}
        className={`relative w-full rounded-2xl border p-2 sm:p-4 overflow-hidden select-none transition-colors duration-300 ${
          isDark
            ? 'bg-[#0e1118]/90 border-slate-800/90 shadow-2xl shadow-cyan-950/20'
            : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
        }`}
        style={{ minHeight: `${dimensions.height}px` }}
      >
        {/* Ambient Studio Grid Lines Background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="w-full h-full bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_2.5rem]" />
        </div>

        {/* SVG Canvas with Smooth Slide and Fade Motion Animations */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${data.timeframe}_${assetMode}`}
            initial={{ opacity: 0, x: 25, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -25, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            <svg
              width={dimensions.width}
              height={dimensions.height}
              onMouseMove={handleMouseMove}
              onTouchMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="w-full h-full cursor-crosshair relative z-10"
            >
              <defs>
                {/* Area Gradient Fill */}
                <linearGradient id={areaGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={chartMode === 'glow' ? 0.35 : 0.08} />
                  <stop offset="50%" stopColor={strokeColor} stopOpacity={chartMode === 'glow' ? 0.12 : 0.02} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>

                {/* Glowing Aura Filter */}
                <filter id="studioGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

            {/* Horizontal Reference Grid Lines */}
            {[0.2, 0.4, 0.6, 0.8].map((ratio) => {
              const y = padding.top + (dimensions.height - padding.top - padding.bottom) * ratio;
              return (
                <line
                  key={ratio}
                  x1={padding.left}
                  y1={y}
                  x2={dimensions.width - padding.right}
                  y2={y}
                  stroke={isDark ? '#1e293b' : '#f1f5f9'}
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              );
            })}

            {/* Volume Bars (If enabled or in Bar mode) */}
            {(chartMode === 'bars' || chartMode === 'glow') &&
              data.points.map((p, idx) => {
                const normP = normalizedPoints[idx];
                if (!normP) return null;
                const maxVol = Math.max(...data.points.map((pt) => pt.volumeUSD));
                const barHeight = (p.volumeUSD / (maxVol || 1)) * 45;
                const barY = dimensions.height - padding.bottom - barHeight;

                return (
                  <rect
                    key={`vol_${idx}`}
                    x={normP.x - 2}
                    y={barY}
                    width="4"
                    height={barHeight}
                    fill={strokeColor}
                    opacity={hoveredIdx === idx ? 0.45 : 0.12}
                    rx="1"
                  />
                );
              })}

            {/* Animated Area Shape */}
            {chartMode !== 'line' && areaD && (
              <motion.path
                d={areaD}
                fill={`url(#${areaGradientId})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
            )}

            {/* Main Smooth Vector Path with Motion Path Draw */}
            {pathD && (
              <motion.path
                d={pathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth={chartMode === 'line' ? "3" : "2.5"}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#studioGlow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            )}

            {/* High/Low Period Marker Nodes */}
            {showExtremes && (
              <>
                {/* Max High Point */}
                {normalizedPoints[maxPointIdx] && (() => {
                  const pt = normalizedPoints[maxPointIdx];
                  const textX = Math.max(70, Math.min(dimensions.width - 70, pt.x));
                  const textY = Math.max(22, pt.y - 12);
                  return (
                    <g>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5"
                        fill="#fcd34d"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <text
                        x={textX}
                        y={textY}
                        textAnchor="middle"
                        fill="#fcd34d"
                        fontSize="13"
                        fontFamily="sans-serif"
                        fontWeight="bold"
                      >
                        HIGH {formatPrice(data.highUSD * priceMultiplier, currency, currencyRates, false)}
                      </text>
                    </g>
                  );
                })()}

                {/* Min Low Point */}
                {normalizedPoints[minPointIdx] && (() => {
                  const pt = normalizedPoints[minPointIdx];
                  const textX = Math.max(70, Math.min(dimensions.width - 70, pt.x));
                  // If low point is near the bottom edge, render text ABOVE circle to avoid clipping
                  const isNearBottom = pt.y > dimensions.height - padding.bottom - 10;
                  const textY = isNearBottom ? pt.y - 12 : Math.min(dimensions.height - 15, pt.y + 20);
                  return (
                    <g>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5"
                        fill="#fcd34d"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <text
                        x={textX}
                        y={textY}
                        textAnchor="middle"
                        fill="#fcd34d"
                        fontSize="13"
                        fontFamily="sans-serif"
                        fontWeight="bold"
                      >
                        LOW {formatPrice(data.lowUSD * priceMultiplier, currency, currencyRates, false)}
                      </text>
                    </g>
                  );
                })()}
              </>
            )}

            {/* Active Scrubber Crosshair & Laser Line */}
            {activeNormalizedPoint && activePoint && (
              <g>
                {/* Vertical Laser Line */}
                <line
                  x1={activeNormalizedPoint.x}
                  y1={padding.top}
                  x2={activeNormalizedPoint.x}
                  y2={dimensions.height - padding.bottom}
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />

                {/* Horizontal Price Line */}
                <line
                  x1={padding.left}
                  y1={activeNormalizedPoint.y}
                  x2={dimensions.width - padding.right}
                  y2={activeNormalizedPoint.y}
                  stroke="#38bdf8"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.6"
                />

                {/* Pulsing Outer Ring */}
                <circle
                  cx={activeNormalizedPoint.x}
                  cy={activeNormalizedPoint.y}
                  r="10"
                  fill={strokeColor}
                  opacity="0.25"
                  className="animate-ping"
                />

                {/* Center Core Point */}
                <circle
                  cx={activeNormalizedPoint.x}
                  cy={activeNormalizedPoint.y}
                  r="5"
                  fill="#ffffff"
                  stroke={strokeColor}
                  strokeWidth="3"
                />
              </g>
            )}

            {/* X-Axis Time Labels */}
            {normalizedPoints.map((p, idx) => {
              // Show label periodically to avoid crowding
              const step = Math.max(1, Math.floor(normalizedPoints.length / 6));
              if (idx % step !== 0 && idx !== normalizedPoints.length - 1) return null;

              return (
                <text
                  key={`x_lbl_${idx}`}
                  x={p.x}
                  y={dimensions.height - 12}
                  textAnchor="middle"
                  fill={isDark ? '#64748b' : '#94a3b8'}
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {data.points[idx].label}
                </text>
              );
            })}
            </svg>
          </motion.div>
        </AnimatePresence>

        {/* Floating Tooltip Card on Scrubber */}
        {activeNormalizedPoint && activePoint && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`absolute z-30 p-3 rounded-xl border shadow-2xl pointer-events-none text-xs font-mono backdrop-blur-md ${
              isDark
                ? 'bg-slate-900/95 border-cyan-500/40 text-slate-100 shadow-cyan-950/50'
                : 'bg-white/95 border-slate-300 text-slate-900 shadow-slate-300'
            }`}
            style={{
              left: Math.min(
                Math.max(10, activeNormalizedPoint.x - 90),
                dimensions.width - 200
              ),
              top: Math.max(10, activeNormalizedPoint.y - 110),
            }}
          >
            <div className="flex items-center justify-between space-x-3 mb-1 pb-1 border-b border-slate-700/40">
              <span className="text-slate-400">{activePoint.label}</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold text-[10px]">
                {data.timeframe} POINT
              </span>
            </div>

            <div className="text-base font-bold font-sans text-amber-400">
              {formatPrice(activePoint.priceUSD * priceMultiplier, currency, currencyRates)}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] mt-1.5 text-slate-400">
              <div>High: <span className="text-slate-200">{formatPrice(activePoint.highUSD * priceMultiplier, currency, currencyRates)}</span></div>
              <div>Low: <span className="text-slate-200">{formatPrice(activePoint.lowUSD * priceMultiplier, currency, currencyRates)}</span></div>
              <div className="col-span-2">Vol: <span className="text-slate-200">{formatCompactNumber(activePoint.volumeUSD)} USD</span></div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
