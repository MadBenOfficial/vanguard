'use client';

import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER, FAUCET, isWired } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import Copyable from './Copyable';

const REV = '1.0';

// An engineering-drawing title block, anchored to the lower-right of an
// otherwise empty stretch of drafting space.
export default function TitleBlock() {
  return (
    <footer style={{ position: 'relative', padding: '40px 18px 28px' }}>
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <div
          className="ticked"
          style={{
            border: '1px solid var(--gridStrong)',
            borderRadius: 4,
            background: 'var(--panel)',
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            minWidth: 'min(420px, 92vw)',
          }}
        >
          <TitleRow label="NETWORK">
            <span style={{ color: 'var(--cyan)' }}>GenLayer Bradbury Testnet</span>
          </TitleRow>
          <TitleRow label="CONTRACT">
            {isWired ? (
              <a
                href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                {shortAddress(CONTRACT_ADDRESS, 6)} <ExternalLink size={11} aria-hidden="true" />
              </a>
            ) : (
              <Copyable value={CONTRACT_ADDRESS} display={`${CONTRACT_ADDRESS} (pending)`} label="contract address" />
            )}
          </TitleRow>
          <TitleRow label="FAUCET">
            <a
              href={FAUCET}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--orange)' }}
            >
              testnet-faucet.genlayer.foundation <ExternalLink size={11} aria-hidden="true" />
            </a>
          </TitleRow>
          <TitleRow label="REV" last>
            <span>{REV} / VANGUARD / DRAWN BY THE CROWD, STEERED BY THE NAVIGATOR</span>
          </TitleRow>
        </div>
      </div>
    </footer>
  );
}

function TitleRow({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  const border = last ? {} : { borderBottom: '1px solid var(--grid)' };
  return (
    <>
      <div
        className="mono measure"
        style={{
          fontSize: 9.5,
          color: 'var(--muted)',
          padding: '9px 12px',
          borderRight: '1px solid var(--grid)',
          background: 'var(--draft)',
          display: 'flex',
          alignItems: 'center',
          ...border,
        }}
      >
        {label}
      </div>
      <div
        className="mono"
        style={{
          fontSize: 11,
          color: 'var(--navy)',
          padding: '9px 12px',
          display: 'flex',
          alignItems: 'center',
          wordBreak: 'break-word',
          ...border,
        }}
      >
        {children}
      </div>
    </>
  );
}
