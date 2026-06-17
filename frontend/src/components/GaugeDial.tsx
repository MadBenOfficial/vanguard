'use client';

// A mini instrument gauge dial. Renders a 240-degree sweep arc with a needle
// tick at the current value. Pure inline SVG, no images.
interface Props {
  label: string;
  value: number; // 0..100
  color: string;
  unit?: string;
  size?: number;
}

const START = 150; // degrees
const SWEEP = 240;

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

export default function GaugeDial({ label, value, color, unit, size = 60 }: Props) {
  const v = Math.max(0, Math.min(100, value));
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 6;
  const end = START + (SWEEP * v) / 100;
  const tick = polar(cx, cy, r, end);
  const inner = polar(cx, cy, r - 6, end);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label} ${v} of 100`}>
        <path d={arcPath(cx, cy, r, START, START + SWEEP)} fill="none" stroke="var(--draft)" strokeWidth={4} strokeLinecap="round" />
        <path d={arcPath(cx, cy, r, START, end)} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
        <line x1={inner.x} y1={inner.y} x2={tick.x} y2={tick.y} stroke={color} strokeWidth={2} />
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize={size * 0.26}
          fontWeight={700}
          fill="var(--navy)"
        >
          {Math.round(v)}
        </text>
      </svg>
      <span className="mono measure" style={{ fontSize: 9, color: 'var(--muted)', letterSpacing: '0.1em' }}>
        {label}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
  );
}
