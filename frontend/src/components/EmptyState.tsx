'use client';

import { Compass, Plus } from 'lucide-react';

interface Props {
  onCommission: () => void;
  canCommission: boolean;
}

// Crafted, on-theme empty state for the fleet board.
export default function EmptyState({ onCommission, canCommission }: Props) {
  return (
    <div
      className="panel ticked gridfield"
      style={{
        padding: '54px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        className="blink"
        style={{
          width: 58,
          height: 58,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          border: '1px dashed var(--cyan)',
          color: 'var(--cyan)',
        }}
      >
        <Compass size={28} aria-hidden="true" />
      </div>
      <h3 className="display" style={{ fontSize: 22, margin: 0, fontWeight: 800 }}>
        No expeditions under way
      </h3>
      <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 420, margin: 0, lineHeight: 1.6 }}>
        The drafting board is clear. Commission the first voyage, hand the Navigator its mandate,
        and pulse the fleet to watch it steer itself.
      </p>
      <button
        onClick={onCommission}
        className="mono"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 4,
          padding: '11px 20px',
          borderRadius: 4,
          border: '1px solid var(--orange)',
          background: 'var(--orange)',
          color: '#fff',
          fontWeight: 700,
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        <Plus size={15} aria-hidden="true" />
        {canCommission ? 'Commission the first' : 'Connect to commission'}
      </button>
    </div>
  );
}
