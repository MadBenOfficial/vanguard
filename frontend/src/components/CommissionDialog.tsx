'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Loader2, Rocket, X } from 'lucide-react';
import { LIMITS } from '@/lib/contract';

interface Props {
  open: boolean;
  busy: boolean;
  onSubmit: (name: string, mandate: string, destination: string) => void;
  onClose: () => void;
}

// The commissioning instrument: the only free-text the crowd ever supplies.
// Name, one-line mandate, destination. From here the Navigator takes the helm.
export default function CommissionDialog({ open, busy, onSubmit, onClose }: Props) {
  const [name, setName] = useState('');
  const [mandate, setMandate] = useState('');
  const [destination, setDestination] = useState('');

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setName('');
      setMandate('');
      setDestination('');
    }
  }, [open]);

  const nameOk = name.trim().length >= LIMITS.name.min && name.trim().length <= LIMITS.name.max;
  const mandateOk =
    mandate.trim().length >= LIMITS.mandate.min && mandate.trim().length <= LIMITS.mandate.max;
  const destOk =
    destination.trim().length >= LIMITS.destination.min &&
    destination.trim().length <= LIMITS.destination.max;
  const valid = nameOk && mandateOk && destOk;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="presentation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 92,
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
            transition={{ type: 'spring', stiffness: 290, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="panel ticked"
            style={{ width: 'min(520px, 96vw)', padding: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="commission-title"
          >
            <div
              className="gridfield"
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--gridStrong)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div className="mono measure" style={{ fontSize: 10, color: 'var(--cyan)' }}>
                  NEW EXPEDITION / WORK ORDER
                </div>
                <h2 id="commission-title" className="display" style={{ fontSize: 22, fontWeight: 900, margin: '4px 0 0' }}>
                  Commission a voyage
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field
                id="exp-name"
                label="Expedition name"
                hint={`${name.trim().length}/${LIMITS.name.max}`}
                over={name.trim().length > LIMITS.name.max}
              >
                <input
                  id="exp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Meridian Drift"
                  maxLength={LIMITS.name.max + 10}
                  style={inputStyle}
                />
              </Field>

              <Field
                id="exp-mandate"
                label="Standing mandate (the Navigator's only orders)"
                hint={`${mandate.trim().length}/${LIMITS.mandate.max}`}
                over={mandate.trim().length > LIMITS.mandate.max}
              >
                <textarea
                  id="exp-mandate"
                  value={mandate}
                  onChange={(e) => setMandate(e.target.value)}
                  rows={3}
                  placeholder="Chart the unmapped current and bring every soul home alive."
                  maxLength={LIMITS.mandate.max + 20}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 72, lineHeight: 1.5 }}
                />
              </Field>

              <Field
                id="exp-dest"
                label="Destination"
                hint={`${destination.trim().length}/${LIMITS.destination.max}`}
                over={destination.trim().length > LIMITS.destination.max}
              >
                <input
                  id="exp-dest"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="The Sable Reach"
                  maxLength={LIMITS.destination.max + 10}
                  style={inputStyle}
                />
              </Field>

              <p className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                Once committed, no human writes another action. The AI Navigator chooses every
                maneuver when you pulse the fleet.
              </p>

              <button
                onClick={() => valid && onSubmit(name.trim(), mandate.trim(), destination.trim())}
                disabled={!valid || busy}
                className="mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 18px',
                  borderRadius: 4,
                  border: '1px solid var(--orange)',
                  background: valid && !busy ? 'var(--orange)' : 'var(--draft)',
                  color: valid && !busy ? '#fff' : 'var(--faint)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: valid && !busy ? 'pointer' : 'not-allowed',
                }}
              >
                {busy ? (
                  <>
                    <Loader2 size={15} className="spin" aria-hidden="true" /> Filing the order
                  </>
                ) : (
                  <>
                    <Rocket size={15} aria-hidden="true" /> Commission expedition
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--paper)',
  border: '1px solid var(--gridStrong)',
  borderRadius: 4,
  padding: '10px 12px',
  fontSize: 14,
  color: 'var(--navy)',
  outline: 'none',
  fontFamily: 'var(--font-body)',
};

function Field({
  id,
  label,
  hint,
  over,
  children,
}: {
  id: string;
  label: string;
  hint: string;
  over: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
        <label htmlFor={id} className="mono measure" style={{ fontSize: 10, color: 'var(--muted)' }}>
          {label}
        </label>
        <span className="mono" style={{ fontSize: 10, color: over ? 'var(--orange)' : 'var(--faint)' }}>
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}
