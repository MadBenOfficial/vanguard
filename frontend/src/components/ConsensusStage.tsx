'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Loader2, Radio, TriangleAlert, X } from 'lucide-react';
import { TxState } from '@/hooks/useTransaction';
import { EXPLORER } from '@/lib/contract';
import { eventMeta, maneuverLabel } from '@/lib/format';

// The transaction lifecycle theater. Shows the live consensus status, a leader
// peek of the Navigator's chosen maneuver and outlook while sealing, then the
// confirmed or failed result. Pinned bottom-center, never blocks the board.
const STAGES = ['Relay', 'Navigator', 'Quorum', 'Seal'] as const;

function stageIndex(tx: TxState): number {
  if (tx.phase === 'wallet' || tx.phase === 'submitted') return 0;
  if (tx.phase === 'consensus') {
    const s = tx.liveStatus.toUpperCase();
    if (s === 'PROPOSING') return 1;
    if (s === 'COMMITTING' || s === 'REVEALING') return 2;
    if (s === 'ACCEPTED' || s === 'FINALIZED') return 3;
    return tx.draft ? 1 : 0;
  }
  if (tx.phase === 'confirmed') return 3;
  return 0;
}

export default function ConsensusStage({ tx, onClose }: { tx: TxState; onClose: () => void }) {
  const active = tx.phase !== 'idle';
  const idx = stageIndex(tx);
  const draft = tx.draft;
  const resolved = tx.phase === 'confirmed';
  const isError = tx.phase === 'error';
  const dismissable = resolved || isError;

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="panel ticked"
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 18,
            transform: 'translateX(-50%)',
            zIndex: 85,
            width: 'min(540px, 94vw)',
            padding: '16px 18px',
            background: 'var(--panel)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div className="mono measure" style={{ fontSize: 10, color: 'var(--cyan)' }}>
              {tx.intent || 'ORDER'} / CONSENSUS RELAY
            </div>
            {dismissable ? (
              <button
                onClick={onClose}
                aria-label="Dismiss"
                style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* stage rail */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {STAGES.map((label, i) => {
              const reached = i <= idx && !isError;
              const current = i === idx && !resolved && !isError;
              return (
                <div key={label} style={{ flex: 1, textAlign: 'center' }}>
                  <div
                    style={{
                      height: 4,
                      borderRadius: 2,
                      background: reached ? 'var(--cyan)' : 'var(--draft)',
                      marginBottom: 5,
                    }}
                  />
                  <span
                    className={`mono measure ${current ? 'blink' : ''}`}
                    style={{ fontSize: 8.5, color: reached ? 'var(--navy)' : 'var(--faint)' }}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {isError ? (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <TriangleAlert size={20} style={{ color: 'var(--orange)', flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <div>
                <div className="display" style={{ fontWeight: 700, fontSize: 14 }}>
                  Order did not commit
                </div>
                <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{tx.error}</p>
                {tx.hash ? <ExplorerLink hash={tx.hash} /> : null}
              </div>
            </div>
          ) : resolved ? (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--ok)', flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <div style={{ flex: 1 }}>
                <div className="display" style={{ fontWeight: 700, fontSize: 14 }}>
                  Sealed under consensus
                </div>
                {draft && draft.maneuver ? (
                  <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
                    Navigator chose{' '}
                    <strong style={{ color: 'var(--navy)' }}>{maneuverLabel(draft.maneuver)}</strong>
                    {draft.event ? (
                      <>
                        {' '}
                        / <span style={{ color: eventMeta(draft.event).color }}>{eventMeta(draft.event).label}</span>
                      </>
                    ) : null}
                    {typeof draft.outlook === 'number' ? ` / outlook ${draft.outlook}` : ''}.
                  </p>
                ) : (
                  <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                    The fleet board has refreshed with the new telemetry.
                  </p>
                )}
                {tx.hash ? <ExplorerLink hash={tx.hash} /> : null}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Loader2 size={20} className="spin" style={{ color: 'var(--cyan)', flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <div style={{ flex: 1 }}>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--cyan)' }}>
                  {tx.liveStatus || 'SUBMITTING'}
                </div>
                <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
                  {idx === 0 && 'Your order is on the relay to the validator network.'}
                  {idx === 1 && 'The AI Navigator is choosing this leg autonomously.'}
                  {idx === 2 && 'Validators re-run the decision; consensus rides on the outlook reading.'}
                  {idx === 3 && 'The agreed leg is sealing onto the chain.'}
                </p>

                <AnimatePresence>
                  {draft && draft.maneuver ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="hairline"
                      style={{
                        marginTop: 10,
                        padding: '8px 10px',
                        borderRadius: 4,
                        background: 'var(--draft)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Radio size={13} style={{ color: 'var(--orange)' }} aria-hidden="true" />
                      <span className="mono measure" style={{ fontSize: 9.5, color: 'var(--faint)' }}>
                        NAVIGATOR DRAFT
                      </span>
                      <span className="mono measure" style={{ fontSize: 11, color: 'var(--navy)' }}>
                        {maneuverLabel(draft.maneuver)}
                      </span>
                      {draft.event ? (
                        <span className="mono measure" style={{ fontSize: 10, color: eventMeta(draft.event).color }}>
                          {eventMeta(draft.event).label}
                        </span>
                      ) : null}
                      {typeof draft.outlook === 'number' ? (
                        <span className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', marginLeft: 'auto' }}>
                          outlook {draft.outlook}
                        </span>
                      ) : null}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function ExplorerLink({ hash }: { hash: string }) {
  return (
    <a
      href={`${EXPLORER}/tx/${hash}`}
      target="_blank"
      rel="noopener noreferrer"
      className="mono"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: 'var(--cyan)' }}
    >
      <ExternalLink size={12} aria-hidden="true" /> View on explorer
    </a>
  );
}
