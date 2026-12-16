/**
 * Generates smooth SVG path string (cubic bezier) for graph points
 */
export interface Point2D {
  x: number;
  y: number;
}

export function generateSmoothSvgPath(
  points: Point2D[],
  width: number,
  height: number,
  padding: { top: number; right: number; bottom: number; left: number }
): { pathD: string; areaD: string; normalizedPoints: Point2D[] } {
  if (!points || points.length === 0) {
    return { pathD: "", areaD: "", normalizedPoints: [] };
  }

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate min and max
  let minY = Infinity;
  let maxY = -Infinity;

  points.forEach((p) => {
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  });

  // Add 4% buffer so line doesn't touch exact border
  const rangeY = maxY - minY || 1;
  const bufferY = rangeY * 0.05;
  const effectiveMinY = minY - bufferY;
  const effectiveMaxY = maxY + bufferY;
  const effectiveRangeY = effectiveMaxY - effectiveMinY;

  // Map data points to SVG coordinates
  const normalizedPoints: Point2D[] = points.map((p, idx) => {
    const xFraction = idx / (points.length - 1 || 1);
    const yFraction = (p.y - effectiveMinY) / effectiveRangeY;

    return {
      x: padding.left + xFraction * chartWidth,
      y: padding.top + (1 - yFraction) * chartHeight, // SVG y is inverted
    };
  });

  if (normalizedPoints.length === 1) {
    const p = normalizedPoints[0];
    return {
      pathD: `M ${p.x} ${p.y} L ${p.x + 10} ${p.y}`,
      areaD: `M ${p.x} ${p.y} L ${p.x + 10} ${p.y} L ${p.x + 10} ${height - padding.bottom} L ${p.x} ${height - padding.bottom} Z`,
      normalizedPoints,
    };
  }

  // Build Cubic Bezier Smooth Path
  let pathD = `M ${normalizedPoints[0].x},${normalizedPoints[0].y}`;

  for (let i = 0; i < normalizedPoints.length - 1; i++) {
    const p0 = normalizedPoints[Math.max(0, i - 1)];
    const p1 = normalizedPoints[i];
    const p2 = normalizedPoints[i + 1];
    const p3 = normalizedPoints[Math.min(normalizedPoints.length - 1, i + 2)];

    // Smooth control points algorithm (Catmull-Rom to Cubic Bezier conversion)
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    pathD += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }

  // Create closed area shape for background gradient
  const lastP = normalizedPoints[normalizedPoints.length - 1];
  const firstP = normalizedPoints[0];
  const areaBottomY = height - padding.bottom;

  const areaD = `${pathD} L ${lastP.x.toFixed(2)},${areaBottomY.toFixed(2)} L ${firstP.x.toFixed(2)},${areaBottomY.toFixed(2)} Z`;

  return {
    pathD,
    areaD,
    normalizedPoints,
  };
}
