'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';

interface Props {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Continue',
  cancelLabel = 'Hold',
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(12,34,51,0.32)',
            backdropFilter: 'blur(3px)',
            padding: 20,
          }}
          onClick={onCancel}
          role="presentation"
        >
          <motion.div
            initial={{ scale: 0.95, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="panel ticked"
            style={{ maxWidth: 460, padding: 26 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <div className="mono measure" style={{ fontSize: 10.5, color: 'var(--cyan)', marginBottom: 8 }}>
              FLIGHT ORDER / CONFIRM
            </div>
            <h2 id="confirm-title" className="display" style={{ fontSize: 22, margin: '0 0 10px', fontWeight: 800 }}>
              {title}
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>{body}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={onCancel}
                className="mono"
                style={{
                  padding: '9px 16px',
                  background: 'transparent',
                  border: '1px solid var(--faint)',
                  borderRadius: 4,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className="mono"
                style={{
                  padding: '9px 18px',
                  background: 'var(--orange)',
                  border: '1px solid var(--orange)',
                  borderRadius: 4,
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
