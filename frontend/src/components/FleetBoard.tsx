'use client';

import { Plus } from 'lucide-react';
import { Expedition } from '@/lib/contract';
import EmptyState from './EmptyState';
import { SkeletonDeck } from './Skeleton';
import TelemetryCard from './TelemetryCard';

interface Props {
  expeditions: Expedition[];
  loading: boolean;
  you: string | null;
  connected: boolean;
  busy: boolean;
  busyId: string | null;
  onCommission: () => void;
  onOpen: (exp: Expedition) => void;
  onPulse: (exp: Expedition) => void;
}

// The hero IS the live fleet board: a blueprint telemetry deck of expedition
// cards with the commission instrument inline. No marketing scroll.
export default function FleetBoard({
  expeditions,
  loading,
  you,
  connected,
  busy,
  busyId,
  onCommission,
  onOpen,
  onPulse,
}: Props) {
  return (
    <section id="fleet" aria-labelledby="fleet-title" style={{ position: 'relative', padding: '28px 18px 40px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {/* board header line */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <div>
            <div className="mono measure" style={{ fontSize: 10, color: 'var(--cyan)' }}>
              LIVE FLEET BOARD / BRADBURY TESTNET
            </div>
            <h1 id="fleet-title" className="display" style={{ fontSize: 30, fontWeight: 900, margin: '6px 0 0', lineHeight: 1.05 }}>
              The fleet steers itself
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: 13.5, maxWidth: 560, margin: '8px 0 0', lineHeight: 1.55 }}>
              Commission a voyage with a single mandate. From then on an autonomous AI Navigator
              plots every maneuver under validator consensus. You set the orders and pulse the
              fleet; no human writes the action.
            </p>
          </div>
          <button
            onClick={onCommission}
            className="mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '11px 18px',
              borderRadius: 4,
              border: '1px solid var(--orange)',
              background: 'var(--orange)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Plus size={15} aria-hidden="true" /> Commission an expedition
          </button>
        </div>

        {/* deck */}
        {loading && expeditions.length === 0 ? (
          <SkeletonDeck />
        ) : expeditions.length === 0 ? (
          <EmptyState onCommission={onCommission} canCommission={connected} />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 16,
            }}
          >
            {expeditions.map((exp) => (
              <TelemetryCard
                key={exp.id}
                exp={exp}
                you={you}
                connected={connected}
                busy={busy}
                busyId={busyId}
                onOpen={onOpen}
                onPulse={onPulse}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
