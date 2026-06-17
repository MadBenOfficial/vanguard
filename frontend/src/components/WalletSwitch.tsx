'use client';

import { AlertTriangle } from 'lucide-react';
import { WalletState } from '@/hooks/useWallet';
import { FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import Copyable from './Copyable';

// The wallet rendered as a physical instrument toggle-switch. Flipping it on
// links the wallet; flipping it off severs the link.
export default function WalletSwitch({ wallet }: { wallet: WalletState }) {
  const { address, balance, connecting, error, hasProvider, onChain, connect, disconnect } = wallet;
  const on = !!address;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {on ? (
        <div style={{ textAlign: 'right', lineHeight: 1.2 }}>
          <Copyable
            value={address as string}
            display={shortAddress(address, 4)}
            label="wallet address"
            className="mono"
          />
          <div className="mono" style={{ fontSize: 10.5, color: onChain ? 'var(--muted)' : 'var(--orange)' }}>
            {onChain ? `${balance ?? '0'} GEN` : (
              <a href={FAUCET} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={11} aria-hidden="true" /> wrong network
              </a>
            )}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'right', lineHeight: 1.2 }}>
          <div className="mono measure" style={{ fontSize: 10, color: 'var(--muted)' }}>
            {connecting ? 'LINKING' : 'WALLET'}
          </div>
          <div className="mono" style={{ fontSize: 10.5, color: error ? 'var(--orange)' : 'var(--faint)' }}>
            {error ?? (hasProvider ? 'offline' : 'no wallet')}
          </div>
        </div>
      )}

      <button
        onClick={on ? disconnect : connect}
        disabled={connecting}
        role="switch"
        aria-checked={on}
        aria-label={on ? 'Sever wallet link' : 'Link wallet'}
        title={on ? 'Sever wallet link' : 'Link wallet'}
        style={{
          position: 'relative',
          width: 52,
          height: 28,
          borderRadius: 4,
          border: `1px solid ${on ? 'var(--cyan)' : 'var(--faint)'}`,
          background: on ? 'rgba(31,143,176,0.14)' : 'var(--draft)',
          cursor: connecting ? 'wait' : 'pointer',
          padding: 0,
          flexShrink: 0,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 2,
            left: on ? 26 : 2,
            width: 22,
            height: 22,
            borderRadius: 3,
            background: on ? 'var(--cyan)' : 'var(--faint)',
            transition: 'left 0.18s ease, background 0.18s ease',
            boxShadow: '0 1px 2px rgba(12,34,51,0.3)',
          }}
        />
      </button>
    </div>
  );
}
