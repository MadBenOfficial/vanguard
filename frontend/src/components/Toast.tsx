'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

export type ToastKind = 'info' | 'success' | 'error';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
}

interface ToastApi {
  push: (kind: ToastKind, title: string, body?: string) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

const ICON = {
  info: Info,
  success: CheckCircle2,
  error: AlertTriangle,
};

const ACCENT: Record<ToastKind, string> = {
  info: 'var(--cyan)',
  success: 'var(--ok)',
  error: 'var(--orange)',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const remove = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (kind: ToastKind, title: string, body?: string) => {
      const id = ++seq.current;
      setItems((xs) => [...xs, { id, kind, title, body }].slice(-4));
      const ttl = kind === 'error' ? 8000 : 5000;
      setTimeout(() => remove(id), ttl);
    },
    [remove],
  );

  const api = useMemo(() => ({ push }), [push]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          zIndex: 80,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 'min(92vw, 380px)',
        }}
      >
        <AnimatePresence>
          {items.map((it) => {
            const Icon = ICON[it.kind];
            return (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="panel ticked"
                style={{ padding: '12px 14px', borderColor: `${ACCENT[it.kind]}66` }}
                role={it.kind === 'error' ? 'alert' : 'status'}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Icon size={18} style={{ color: ACCENT[it.kind], marginTop: 1 }} aria-hidden="true" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }} className="display">
                      {it.title}
                    </div>
                    {it.body ? (
                      <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{it.body}</div>
                    ) : null}
                  </div>
                  <button
                    onClick={() => remove(it.id)}
                    aria-label="Dismiss"
                    style={{ background: 'none', border: 'none', color: 'var(--faint)', cursor: 'pointer' }}
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
