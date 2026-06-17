'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Expedition, fetchExpeditions, fetchStats, isWired, Stats } from '@/lib/contract';

const POLL_MS = 90_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract|0xPENDING|invalid address/i.test(msg)) {
    return {
      message: 'No fleet is wired at the configured address on Bradbury yet.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The relay is rate limiting reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The fleet telemetry is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

export interface FleetData {
  expeditions: Expedition[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useFleetData(): FleetData {
  const [expeditions, setExpeditions] = useState<Expedition[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    // Before the contract address is wired, present the crafted empty state
    // instead of hammering the RPC with a placeholder address.
    if (!isWired) {
      if (!alive.current) return;
      setExpeditions([]);
      setStats({ expeditions: 0, pulses: 0, arrived: 0, lost: 0, active: 0 });
      setError(null);
      setDiagnostic(false);
      setLoading(false);
      return;
    }
    try {
      const [list, sx] = await Promise.all([fetchExpeditions(0), fetchStats()]);
      if (!alive.current) return;
      setExpeditions(list);
      setStats(sx);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  // Stats derived client-side as a fallback when the view lags behind.
  const derivedStats = useMemo<Stats | null>(() => {
    if (stats) return stats;
    if (!expeditions.length) return null;
    let arrived = 0;
    let lost = 0;
    let active = 0;
    for (const e of expeditions) {
      if (e.status === 'ARRIVED') arrived += 1;
      else if (e.status === 'LOST') lost += 1;
      else if (e.status === 'OPEN') active += 1;
    }
    return { expeditions: expeditions.length, pulses: 0, arrived, lost, active };
  }, [stats, expeditions]);

  return {
    expeditions,
    stats: derivedStats,
    loading,
    error,
    diagnostic,
    refresh,
    setBusy,
  };
}
