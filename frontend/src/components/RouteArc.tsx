'use client';

import { progress } from '@/lib/format';

// A dashed route arc from origin to destination with a ship progress marker.
// Pure inline SVG. `distance` is leagues remaining (0..100); progress is the
// fraction already travelled.
interface Props {
  distance: number;
  status: 'OPEN' | 'ARRIVED' | 'LOST' | '';
  width?: number;
  height?: number;
  destination?: string;
}

export default function RouteArc({ distance, status, width = 300, height = 96, destination }: Props) {
  const p = status === 'ARRIVED' ? 1 : progress(distance);
  const pad = 22;
  const x0 = pad;
  const x1 = width - pad;
  const y0 = height - 22;
  const peak = 22;

  // Quadratic arc control point.
  const cx = (x0 + x1) / 2;
  const cy = y0 - (height - 44);

  // Point on the quadratic Bezier at parameter t.
  const bez = (t: number) => {
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y0;
    return { x, y };
  };
  const ship = bez(Math.max(0, Math.min(1, p)));
  const markerColor =
    status === 'LOST' ? 'var(--orange)' : status === 'ARRIVED' ? 'var(--ok)' : 'var(--cyan)';

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Route ${Math.round(p * 100)} percent complete`}>
      {/* baseline measure */}
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--grid)" strokeWidth={1} strokeDasharray="2 4" />
      {/* full planned arc */}
      <path
        d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y0}`}
        fill="none"
        stroke="var(--faint)"
        strokeWidth={1.4}
        strokeDasharray="6 6"
        opacity={0.7}
      />
      {/* travelled arc (approximate by sampling) */}
      <path
        d={(() => {
          const steps = 28;
          const lim = Math.round(steps * Math.max(0, Math.min(1, p)));
          let d = `M ${x0} ${y0}`;
          for (let i = 1; i <= lim; i++) {
            const pt = bez(i / steps);
            d += ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
          }
          return d;
        })()}
        fill="none"
        stroke={markerColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* origin node */}
      <circle cx={x0} cy={y0} r={3.5} fill="var(--muted)" />
      {/* destination node (crosshair) */}
      <g stroke="var(--navy)" strokeWidth={1.2}>
        <line x1={x1 - 6} y1={y0} x2={x1 + 6} y2={y0} />
        <line x1={x1} y1={y0 - 6} x2={x1} y2={y0 + 6} />
      </g>
      {/* ship marker */}
      <circle cx={ship.x} cy={ship.y} r={5} fill={markerColor} />
      <circle cx={ship.x} cy={ship.y} r={9} fill="none" stroke={markerColor} strokeWidth={1} opacity={0.5} />
      {destination ? (
        <text
          x={x1}
          y={y0 + 16}
          textAnchor="end"
          fontFamily="var(--font-mono)"
          fontSize={9}
          fill="var(--muted)"
        >
          {destination.slice(0, 22).toUpperCase()}
        </text>
      ) : null}
    </svg>
  );
}
