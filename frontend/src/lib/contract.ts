import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live VANGUARD contract on GenLayer Bradbury Testnet. The parent wires the
// real address in after deployment. Until then these are clearly-marked
// placeholders.
export const CONTRACT_ADDRESS = '0x93717b5Be8a4CdA782400CeE44062c6A738c13b2' as const;
export const DEPLOY_TX = '0xc95d8f3365795766af13c4f78c19692105ca26b8ee586387a41e305794d4955f' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

const PLACEHOLDER = '0xPENDING';
export const isWired = (CONTRACT_ADDRESS as string) !== PLACEHOLDER;

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

// Cast keeps genlayer-js happy when the address is still a placeholder.
const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- char limits mirrored from the contract -----------------------------

export const LIMITS = {
  name: { min: 1, max: 60 },
  mandate: { min: 1, max: 200 },
  destination: { min: 1, max: 60 },
} as const;

// ---- shapes returned by the contract views -------------------------------

export type Status = 'OPEN' | 'ARRIVED' | 'LOST' | '';
export type Maneuver = 'PRESS_ON' | 'REROUTE' | 'FORAGE' | 'REPAIR' | 'SHELTER' | 'SIGNAL' | '';
export type EventKind = 'ADVANCE' | 'STALL' | 'WINDFALL' | 'PERIL' | '';

export interface LogEntry {
  maneuver: Maneuver;
  event: EventKind;
  outlook: number;
  line: string;
}

export interface Expedition {
  id: string;
  name: string;
  mandate: string;
  destination: string;
  distance: number; // leagues remaining, 0..100 (0 = arrived)
  hull: number;
  provisions: number;
  morale: number;
  status: Status;
  leg: number;
  commissioner: string;
  log: LogEntry[];
}

export interface Stats {
  expeditions: number;
  pulses: number;
  arrived: number;
  lost: number;
  active: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asStatus(v: unknown): Status {
  const s = str(v).toUpperCase();
  return s === 'OPEN' || s === 'ARRIVED' || s === 'LOST' ? (s as Status) : '';
}

function asManeuver(v: unknown): Maneuver {
  const s = str(v).toUpperCase();
  return (['PRESS_ON', 'REROUTE', 'FORAGE', 'REPAIR', 'SHELTER', 'SIGNAL'] as const).includes(
    s as never,
  )
    ? (s as Maneuver)
    : '';
}

function asEvent(v: unknown): EventKind {
  const s = str(v).toUpperCase();
  return (['ADVANCE', 'STALL', 'WINDFALL', 'PERIL'] as const).includes(s as never)
    ? (s as EventKind)
    : '';
}

function asLog(raw: unknown): LogEntry[] {
  const arr = (normalize(raw) as unknown[]) ?? [];
  if (!Array.isArray(arr)) return [];
  return arr.map((e) => {
    const r = toRecord<Record<string, unknown>>(e);
    return {
      maneuver: asManeuver(r.maneuver),
      event: asEvent(r.event),
      outlook: num(r.outlook),
      line: str(r.line),
    };
  });
}

function asExpedition(raw: unknown): Expedition {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    name: str(r.name),
    mandate: str(r.mandate),
    destination: str(r.destination),
    distance: num(r.distance),
    hull: num(r.hull),
    provisions: num(r.provisions),
    morale: num(r.morale),
    status: asStatus(r.status),
    leg: num(r.leg),
    commissioner: str(r.commissioner),
    log: asLog(r.log),
  };
}

export async function fetchExpeditions(start = 0): Promise<Expedition[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_expeditions', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return Array.isArray(arr) ? arr.map(asExpedition) : [];
}

export async function fetchExpedition(id: string): Promise<Expedition | null> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_expedition', args: [id] }),
  );
  const rec = toRecord<Record<string, unknown>>(normalize(raw));
  if (!rec || !rec.id) return null;
  return asExpedition(rec);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    expeditions: num(r.expeditions),
    pulses: num(r.pulses),
    arrived: num(r.arrived),
    lost: num(r.lost),
    active: num(r.active),
  };
}

// ---- writes --------------------------------------------------------------

export function commission(
  client: WalletClient,
  name: string,
  mandate: string,
  destination: string,
) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'commission',
    args: [name, mandate, destination],
    value: 0n,
  });
}

export function advance(client: WalletClient, expeditionId: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'advance',
    args: [expeditionId],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  maneuver: Maneuver;
  event: EventKind;
  outlook?: number;
  line?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

// Peek at the leader's drafted decision inside the transaction receipt before
// the ruling has fully sealed. Scans the base64 eq_output for a JSON object
// carrying the Navigator's chosen maneuver.
export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && ('maneuver' in obj || 'outlook' in obj)) {
          return {
            maneuver: asManeuver(obj.maneuver),
            event: asEvent(obj.event),
            outlook: obj.outlook !== undefined ? num(obj.outlook) : undefined,
            line: obj.line !== undefined ? str(obj.line) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
