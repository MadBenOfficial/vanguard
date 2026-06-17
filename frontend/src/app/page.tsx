'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BlueprintCanvas from '@/components/BlueprintCanvas';
import CommandConsole from '@/components/CommandConsole';
import CommissionDialog from '@/components/CommissionDialog';
import ConfirmDialog from '@/components/ConfirmDialog';
import ConsensusStage from '@/components/ConsensusStage';
import DataErrorBoundary from '@/components/DataErrorBoundary';
import ErrorState from '@/components/ErrorState';
import FleetBoard from '@/components/FleetBoard';
import InstrumentRibbon from '@/components/InstrumentRibbon';
import TitleBlock from '@/components/TitleBlock';
import { ToastProvider, useToast } from '@/components/Toast';
import { useFleetData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { useWallet } from '@/hooks/useWallet';
import {
  advance as advanceWrite,
  commission as commissionWrite,
  Expedition,
  LeaderDraft,
} from '@/lib/contract';
import { maneuverLabel } from '@/lib/format';

type Pending =
  | { kind: 'commission'; name: string; mandate: string; destination: string }
  | { kind: 'pulse'; exp: Expedition }
  | null;

function Shell() {
  const wallet = useWallet();
  const data = useFleetData();
  const tx = useTransaction();
  const toast = useToast();

  const [commissionOpen, setCommissionOpen] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { setBusy, refresh, expeditions } = data;

  // Keep the open console live by deriving the selected expedition from the
  // freshest data on every refresh.
  const selected = useMemo(
    () => (selectedId ? expeditions.find((e) => e.id === selectedId) ?? null : null),
    [selectedId, expeditions],
  );

  const busy =
    tx.state.phase === 'wallet' || tx.state.phase === 'submitted' || tx.state.phase === 'consensus';

  const onConfirmed = useCallback(
    (status: string, draft: LeaderDraft | null) => {
      if (tx.state.intent === 'Commission') {
        toast.push('success', 'Expedition commissioned', 'The Navigator has the helm. Pulse it to set the first leg.');
      } else if (draft && draft.maneuver) {
        toast.push(
          'success',
          'Leg sealed',
          `Navigator chose ${maneuverLabel(draft.maneuver)}${
            typeof draft.outlook === 'number' ? ` at outlook ${draft.outlook}` : ''
          }.`,
        );
      } else {
        toast.push('success', 'Order sealed', `Settled as ${status}.`);
      }
      setBusyId(null);
      void refresh();
    },
    [toast, refresh, tx.state.intent],
  );

  const dispatch = useCallback(
    (p: Pending) => {
      if (!p || !wallet.address) return;
      if (p.kind === 'commission') {
        tx.run({
          account: wallet.address,
          intent: 'Commission',
          send: (client) => commissionWrite(client, p.name, p.mandate, p.destination),
          onBusy: setBusy,
          onConfirmed,
        });
      } else {
        setBusyId(p.exp.id);
        tx.run({
          account: wallet.address,
          intent: 'Pulse',
          send: (client) => advanceWrite(client, p.exp.id),
          onBusy: setBusy,
          onConfirmed,
        });
      }
    },
    [wallet.address, tx, setBusy, onConfirmed],
  );

  // Commission flow: form -> confirm -> write.
  const onCommissionSubmit = useCallback((name: string, mandate: string, destination: string) => {
    setCommissionOpen(false);
    setPending({ kind: 'commission', name, mandate, destination });
  }, []);

  const onCommissionClick = useCallback(() => {
    if (!wallet.address) {
      wallet.connect();
      return;
    }
    setCommissionOpen(true);
  }, [wallet]);

  // Pulse flow: click -> confirm -> write.
  const onPulse = useCallback(
    (exp: Expedition) => {
      if (!wallet.address) {
        wallet.connect();
        return;
      }
      if (busy) return;
      setPending({ kind: 'pulse', exp });
    },
    [wallet, busy],
  );

  // Surface terminal tx errors as a toast as well as in the stage.
  const lastErr = useRef<string | null>(null);
  useEffect(() => {
    if (tx.state.phase === 'error' && tx.state.error && tx.state.error !== lastErr.current) {
      lastErr.current = tx.state.error;
      toast.push('error', 'Order faltered', tx.state.error);
      setBusyId(null);
    }
    if (tx.state.phase !== 'error') lastErr.current = null;
  }, [tx.state.phase, tx.state.error, toast]);

  const confirmBody =
    pending?.kind === 'pulse'
      ? `This pulses "${pending.exp.name}". The AI Navigator will autonomously choose the next maneuver, and the leg will seal under validator consensus on Bradbury Testnet. Network fees apply.`
      : 'This commissions a new expedition on Bradbury Testnet. Network fees apply. Continue?';

  return (
    <>
      <BlueprintCanvas />

      <div style={{ position: 'relative', zIndex: 10 }}>
        <InstrumentRibbon wallet={wallet} stats={data.stats} loading={data.loading} />

        <main>
          {data.error && !data.loading ? (
            <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 20px 0' }}>
              <ErrorState
                message={data.error}
                diagnostic={data.diagnostic}
                onRetry={() => void refresh()}
              />
            </div>
          ) : (
            <DataErrorBoundary>
              <FleetBoard
                expeditions={data.expeditions}
                loading={data.loading}
                you={wallet.address}
                connected={!!wallet.address}
                busy={busy}
                busyId={busyId}
                onCommission={onCommissionClick}
                onOpen={(exp) => setSelectedId(exp.id)}
                onPulse={onPulse}
              />
            </DataErrorBoundary>
          )}

          <TitleBlock />
        </main>
      </div>

      <CommandConsole
        exp={selected}
        you={wallet.address}
        connected={!!wallet.address}
        busy={busy}
        busyId={busyId}
        onPulse={onPulse}
        onClose={() => setSelectedId(null)}
      />

      <CommissionDialog
        open={commissionOpen}
        busy={busy}
        onSubmit={onCommissionSubmit}
        onClose={() => setCommissionOpen(false)}
      />

      <ConfirmDialog
        open={!!pending}
        title={pending?.kind === 'pulse' ? 'Pulse the Navigator' : 'Commission the voyage'}
        body={confirmBody}
        confirmLabel={pending?.kind === 'pulse' ? 'Pulse' : 'Commission'}
        cancelLabel="Stand down"
        onConfirm={() => {
          const p = pending;
          setPending(null);
          dispatch(p);
        }}
        onCancel={() => setPending(null)}
      />

      <ConsensusStage tx={tx.state} onClose={tx.reset} />
    </>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
