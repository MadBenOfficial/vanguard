'use client';

import { ExternalLink, RotateCw, SatelliteDish } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

interface Props {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

export default function ErrorState({ message, diagnostic, onRetry }: Props) {
  return (
    <div
      className="panel ticked"
      style={{ padding: '32px 24px', borderColor: 'rgba(255,106,61,0.6)', textAlign: 'center' }}
      role="alert"
    >
      <SatelliteDish size={28} style={{ color: 'var(--orange)' }} aria-hidden="true" />
      <h3 className="display" style={{ fontSize: 19, margin: '12px 0 6px', fontWeight: 800 }}>
        Telemetry lost
      </h3>
      <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 420, margin: '0 auto 18px', lineHeight: 1.6 }}>
        {message}
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {onRetry ? (
          <button
            onClick={onRetry}
            className="mono"
            style={{
              padding: '9px 16px',
              background: 'transparent',
              border: '1px solid var(--cyan)',
              borderRadius: 4,
              color: 'var(--cyan)',
              cursor: 'pointer',
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <RotateCw size={14} aria-hidden="true" /> Re-acquire signal
          </button>
        ) : null}
        {diagnostic ? (
          <a
            href={EXPLORER}
            target="_blank"
            rel="noopener noreferrer"
            className="mono"
            style={{
              padding: '9px 16px',
              border: '1px solid var(--faint)',
              borderRadius: 4,
              color: 'var(--muted)',
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <ExternalLink size={14} aria-hidden="true" /> Open explorer
          </a>
        ) : null}
      </div>
    </div>
  );
}
