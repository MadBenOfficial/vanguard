'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface Props {
  value: string;
  label?: string;
  display?: string;
  className?: string;
}

export default function Copyable({ value, label, display, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard may be blocked */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`mono ${className ?? ''}`}
      aria-label={`Copy ${label ?? value}`}
      title={value}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        color: 'inherit',
        padding: 0,
      }}
    >
      <span>{display ?? value}</span>
      {copied ? (
        <Check size={13} style={{ color: 'var(--ok)' }} aria-hidden="true" />
      ) : (
        <Copy size={13} aria-hidden="true" />
      )}
    </button>
  );
}
