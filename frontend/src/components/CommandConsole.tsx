'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { Loader2, Radio, X } from 'lucide-react';
import { Expedition } from '@/lib/contract';
import {
  eventMeta,
  gaugeColor,
  maneuverLabel,
  progress,
  sameAddress,
  shortAddress,
  statusMeta,
} from '@/lib/format';
import GaugeDial from './GaugeDial';
import RouteArc from './RouteArc';
import Copyable from './Copyable';

interface Props {
  exp: Expedition | null;
  you: string | null;
  connected: boolean;
  busy: boolean;
  busyId: string | null;
  onPulse: (exp: Expedition) => void;
  onClose: () => void;
}

// Master-detail command console for a single expedition: full route arc, four
// gauges, and a scrolling Navigator decision log (newest first).
export default function CommandConsole({ exp, you, connected, busy, busyId, onPulse, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      {exp ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="presentation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(12,34,51,0.32)',
            backdropFilter: 'blur(3px)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
          }}
        >
          <motion.div
            initial={{ scale: 0.96, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="panel ticked"
            style={{
              width: 'min(680px, 96vw)',
              maxHeight: '90vh',
              overflow: 'auto',
              padding: 0,
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="console-title"
          >
            <ConsoleBody
              exp={exp}
              you={you}
              connected={connected}
              busy={busy}
              busyId={busyId}
              onPulse={onPulse}
              onClose={onClose}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function ConsoleBody({ exp, you, connected, busy, busyId, onPulse, onClose }: Props & { exp: Expedition }) {
  const meta = statusMeta(exp.status);
  const mine = sameAddress(exp.commissioner, you);
  const open = exp.status === 'OPEN';
  const transit = Math.round(progress(exp.distance) * 100);
  const thisBusy = busy && busyId === exp.id;
  const log = [...exp.log].reverse(); // newest first

  return (
    <div>
      {/* header bar */}
      <div
        className="gridfield"
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--gridStrong)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div className="mono measure" style={{ fontSize: 10, color: 'var(--cyan)' }}>
            {exp.id} / COMMAND CONSOLE
          </div>
          <h2 id="console-title" className="display" style={{ fontSize: 24, fontWeight: 900, margin: '4px 0 0' }}>
            {exp.name}
          </h2>
          <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
            DEST {exp.destination} / LEG {exp.leg}
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close console"
          style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* status + mandate */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span
            className="mono measure"
            style={{ fontSize: 10.5, color: meta.color, border: `1px solid ${meta.color}`, borderRadius: 3, padding: '3px 9px' }}
          >
            {meta.label}
          </span>
          {mine ? (
            <span className="mono measure" style={{ fontSize: 10, color: 'var(--orange)' }}>
              YOUR COMMAND
            </span>
          ) : null}
        </div>

        <div className="hairline" style={{ borderRadius: 4, padding: 12, background: 'var(--draft)' }}>
          <div className="mono measure" style={{ fontSize: 9, color: 'var(--faint)', marginBottom: 4 }}>
            STANDING MANDATE
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'var(--navy)' }}>{exp.mandate}</p>
        </div>

        {/* route arc */}
        <div className="hairline" style={{ borderRadius: 4, padding: '8px 8px 0', background: 'var(--draft)' }}>
          <RouteArc distance={exp.distance} status={exp.status} destination={exp.destination} width={620} height={130} />
        </div>

        {/* gauges */}
        <div style={{ display: 'flex', justifyContent: 'space-around', gap: 8, flexWrap: 'wrap' }}>
          <GaugeDial label="Hull" value={exp.hull} color={gaugeColor(exp.hull)} size={76} />
          <GaugeDial label="Provisions" value={exp.provisions} color={gaugeColor(exp.provisions)} size={76} />
          <GaugeDial label="Crew morale" value={exp.morale} color={gaugeColor(exp.morale)} size={76} />
          <GaugeDial label="Transit" value={transit} color={gaugeColor(transit)} size={76} />
        </div>

        {/* pulse control */}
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
              padding: '12px 18px',
              borderRadius: 4,
              border: `1px solid ${connected ? 'var(--orange)' : 'var(--cyan)'}`,
              background: connected ? 'var(--orange)' : 'transparent',
              color: connected ? '#fff' : 'var(--cyan)',
              fontWeight: 700,
              fontSize: 13,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            {thisBusy ? (
              <>
                <Loader2 size={15} className="spin" aria-hidden="true" /> Navigator deciding
              </>
            ) : (
              <>
                <Radio size={15} aria-hidden="true" /> {connected ? 'Pulse the Navigator' : 'Connect to pulse'}
              </>
            )}
          </button>
        ) : null}

        {/* decision log */}
        <div>
          <div className="mono measure" style={{ fontSize: 10, color: 'var(--cyan)', marginBottom: 8 }}>
            NAVIGATOR DECISION LOG
          </div>
          {log.length === 0 ? (
            <div
              className="mono"
              style={{ fontSize: 12, color: 'var(--muted)', padding: '14px 0', textAlign: 'center', border: '1px dashed var(--grid)', borderRadius: 4 }}
            >
              No legs logged yet. Pulse the expedition to record the first.
            </div>
          ) : (
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {log.map((entry, i) => {
                const legNo = exp.leg - i;
                const em = eventMeta(entry.event);
                return (
                  <li
                    key={`${legNo}-${i}`}
                    className="hairline"
                    style={{ borderRadius: 4, padding: '10px 12px', background: 'var(--panel)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontSize: 10.5, color: 'var(--faint)' }}>
                        LEG {legNo}
                      </span>
                      <span className="mono measure" style={{ fontSize: 10, color: 'var(--navy)' }}>
                        {maneuverLabel(entry.maneuver)}
                      </span>
                      <span
                        className="mono measure"
                        style={{ fontSize: 9.5, color: em.color, border: `1px solid ${em.color}`, borderRadius: 3, padding: '1px 6px' }}
                      >
                        {em.label}
                      </span>
                      <span className="mono" style={{ fontSize: 10, color: 'var(--muted)', marginLeft: 'auto' }}>
                        outlook {entry.outlook}
                      </span>
                    </div>
                    <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5, color: 'var(--muted)' }}>
                      {entry.line}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* commissioner */}
        <div className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
          COMMISSIONED BY{' '}
          <Copyable value={exp.commissioner} display={shortAddress(exp.commissioner, 5)} label="commissioner address" />
        </div>
      </div>
    </div>
  );
}
