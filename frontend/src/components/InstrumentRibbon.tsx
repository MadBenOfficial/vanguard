'use client';

import { WalletState } from '@/hooks/useWallet';
import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';
import { SkeletonLine } from './Skeleton';
import WalletSwitch from './WalletSwitch';

interface Props {
  wallet: WalletState;
  stats: Stats | null;
  loading: boolean;
}

// Horizontal instrument ribbon: mission-patch brand left, live fleet readout
// gauges center, wallet toggle-switch right.
export default function InstrumentRibbon({ wallet, stats, loading }: Props) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 60,
        background: 'rgba(244,248,251,0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--gridStrong)',
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {/* mission patch brand */}
        <a href="#fleet" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }} aria-label="Vanguard, to the fleet board">
          <MissionPatch />
          <div style={{ lineHeight: 1 }}>
            <div className="display" style={{ fontSize: 19, fontWeight: 900, letterSpacing: '0.04em' }}>
              VANGUARD
            </div>
            <div className="mono measure" style={{ fontSize: 8.5, color: 'var(--muted)', marginTop: 2 }}>
              AUTONOMOUS FLEET CONTROL
            </div>
          </div>
        </a>

        {/* center readout gauges */}
        <div
          className="readout"
          style={{ display: 'flex', alignItems: 'center', gap: 18 }}
        >
          <Readout label="Active" value={stats} pick={(s) => s.active} loading={loading} color="var(--cyan)" />
          <Divider />
          <Readout label="Arrived" value={stats} pick={(s) => s.arrived} loading={loading} color="var(--ok)" />
          <Divider />
          <Readout label="Lost" value={stats} pick={(s) => s.lost} loading={loading} color="var(--orange)" />
        </div>

        {/* wallet */}
        <WalletSwitch wallet={wallet} />
      </div>

      <style jsx>{`
        @media (max-width: 720px) {
          .readout {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}

function Divider() {
  return <span aria-hidden="true" style={{ width: 1, height: 26, background: 'var(--grid)' }} />;
}

function Readout({
  label,
  value,
  pick,
  loading,
  color,
}: {
  label: string;
  value: Stats | null;
  pick: (s: Stats) => number;
  loading: boolean;
  color: string;
}) {
  return (
    <div style={{ textAlign: 'center', minWidth: 48 }}>
      {loading && !value ? (
        <SkeletonLine w={36} h={20} />
      ) : (
        <div className="mono" style={{ fontSize: 20, fontWeight: 700, color, lineHeight: 1 }}>
          {value ? formatFigure(pick(value)) : '0'}
        </div>
      )}
      <div className="mono measure" style={{ fontSize: 8.5, color: 'var(--muted)', marginTop: 3 }}>
        {label}
      </div>
    </div>
  );
}

function MissionPatch() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <polygon
        points="17,2 30,9.5 30,24.5 17,32 4,24.5 4,9.5"
        fill="var(--panel)"
        stroke="var(--navy)"
        strokeWidth="1.4"
      />
      <circle cx="17" cy="17" r="8.5" fill="none" stroke="var(--cyan)" strokeWidth="1" strokeDasharray="3 3" />
      {/* compass star */}
      <path d="M17 8 L19 17 L17 26 L15 17 Z" fill="var(--orange)" />
      <path d="M8 17 L17 15 L26 17 L17 19 Z" fill="var(--navy)" opacity="0.7" />
      <circle cx="17" cy="17" r="1.6" fill="var(--navy)" />
    </svg>
  );
}
