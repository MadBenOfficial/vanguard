'use client';

import { Loader2, Radio, Maximize2 } from 'lucide-react';
import { Expedition } from '@/lib/contract';
import { gaugeColor, progress, sameAddress, statusMeta } from '@/lib/format';
import GaugeDial from './GaugeDial';
import RouteArc from './RouteArc';

interface Props {
  exp: Expedition;
  you: string | null;
  connected: boolean;
  busy: boolean;
  busyId: string | null;
  onOpen: (exp: Expedition) => void;
  onPulse: (exp: Expedition) => void;
}

export default function TelemetryCard({ exp, you, connected, busy, busyId, onOpen, onPulse }: Props) {
  const meta = statusMeta(exp.status);
  const mine = sameAddress(exp.commissioner, you);
  const open = exp.status === 'OPEN';
  const transit = Math.round(progress(exp.distance) * 100);
  const thisBusy = busy && busyId === exp.id;

  return (
    <article
      className="panel ticked rise"
      style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative' }}
    >
      {/* header line */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div className="mono measure" style={{ fontSize: 9.5, color: 'var(--cyan)' }}>
            {exp.id} {mine ? '/ YOUR COMMAND' : ''}
          </div>
          <h3
            className="display"
            style={{ fontSize: 19, fontWeight: 800, margin: '3px 0 0', lineHeight: 1.15, wordBreak: 'break-word' }}
          >
            {exp.name}
          </h3>
        </div>
        <button
          onClick={() => onOpen(exp)}
          aria-label={`Open command console for ${exp.name}`}
          className="mono"
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '5px 8px',
            border: '1px solid var(--grid)',
            borderRadius: 4,
            background: 'transparent',
            color: 'var(--muted)',
            cursor: 'pointer',
            fontSize: 10.5,
          }}
        >
          <Maximize2 size={12} aria-hidden="true" /> Console
        </button>
      </div>

      {/* status + leg */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span
          className="mono measure"
          style={{
            fontSize: 10,
            color: meta.color,
            border: `1px solid ${meta.color}`,
            borderRadius: 3,
            padding: '2px 7px',
          }}
        >
          {meta.label}
        </span>
        <span className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
          LEG {exp.leg} / {exp.destination}
        </span>
      </div>

      {/* route arc */}
      <div className="hairline" style={{ borderRadius: 4, padding: '4px 4px 0', background: 'var(--draft)' }}>
        <RouteArc distance={exp.distance} status={exp.status} destination={exp.destination} />
      </div>

      {/* mandate */}
      <p
        style={{
          color: 'var(--muted)',
          fontSize: 12.5,
          lineHeight: 1.5,
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
        title={exp.mandate}
      >
        <span className="mono measure" style={{ fontSize: 9, color: 'var(--faint)' }}>
          MANDATE{' '}
        </span>
        {exp.mandate}
      </p>

      {/* gauges */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
        <GaugeDial label="Hull" value={exp.hull} color={gaugeColor(exp.hull)} />
        <GaugeDial label="Prov" value={exp.provisions} color={gaugeColor(exp.provisions)} />
        <GaugeDial label="Crew" value={exp.morale} color={gaugeColor(exp.morale)} />
        <GaugeDial label="Transit" value={transit} color={gaugeColor(transit)} />
      </div>

      {/* pulse */}
      {open ? (
        <button
          onClick={() => onPulse(exp)}
          disabled={busy}
          className="mono"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 4,
            border: `1px solid ${connected ? 'var(--orange)' : 'var(--cyan)'}`,
            background: connected ? 'var(--orange)' : 'transparent',
            color: connected ? '#fff' : 'var(--cyan)',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy && !thisBusy ? 0.5 : 1,
          }}
        >
          {thisBusy ? (
            <>
              <Loader2 size={14} className="spin" aria-hidden="true" /> Pulsing
            </>
          ) : (
            <>
              <Radio size={14} aria-hidden="true" /> {connected ? 'Pulse the Navigator' : 'Connect to pulse'}
            </>
          )}
        </button>
      ) : (
        <div
          className="mono measure"
          style={{
            textAlign: 'center',
            fontSize: 10.5,
            color: 'var(--muted)',
            padding: '9px 0',
            border: '1px dashed var(--grid)',
            borderRadius: 4,
          }}
        >
          {exp.status === 'ARRIVED' ? 'Voyage complete / logbook sealed' : 'Lost to the deep / logbook sealed'}
        </div>
      )}
    </article>
  );
}
