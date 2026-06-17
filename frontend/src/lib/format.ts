import { EventKind, Maneuver, Status } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Leagues remaining (0..100) translated to a progress fraction toward arrival.
export function progress(distance: number): number {
  const d = Math.max(0, Math.min(100, distance));
  return (100 - d) / 100;
}

export interface StatusMeta {
  color: string;
  label: string;
}

export const STATUS_META: Record<Exclude<Status, ''>, StatusMeta> = {
  OPEN: { color: 'var(--cyan)', label: 'Under way' },
  ARRIVED: { color: 'var(--ok)', label: 'Arrived' },
  LOST: { color: 'var(--orange)', label: 'Lost' },
};

export function statusMeta(s: Status): StatusMeta {
  if (s === 'OPEN' || s === 'ARRIVED' || s === 'LOST') return STATUS_META[s];
  return { color: 'var(--muted)', label: 'Pending' };
}

const MANEUVER_LABEL: Record<Exclude<Maneuver, ''>, string> = {
  PRESS_ON: 'Press on',
  REROUTE: 'Reroute',
  FORAGE: 'Forage',
  REPAIR: 'Repair',
  SHELTER: 'Shelter',
  SIGNAL: 'Signal',
};

export function maneuverLabel(m: Maneuver): string {
  return m && m in MANEUVER_LABEL ? MANEUVER_LABEL[m as Exclude<Maneuver, ''>] : 'Hold';
}

const EVENT_META: Record<Exclude<EventKind, ''>, StatusMeta> = {
  ADVANCE: { color: 'var(--cyan)', label: 'Advance' },
  STALL: { color: 'var(--muted)', label: 'Stall' },
  WINDFALL: { color: 'var(--ok)', label: 'Windfall' },
  PERIL: { color: 'var(--orange)', label: 'Peril' },
};

export function eventMeta(e: EventKind): StatusMeta {
  if (e && e in EVENT_META) return EVENT_META[e as Exclude<EventKind, ''>];
  return { color: 'var(--muted)', label: 'Quiet' };
}

// Gauge color band: green high, amber mid, orange low.
export function gaugeColor(v: number): string {
  if (v >= 60) return 'var(--cyan)';
  if (v >= 30) return 'var(--amber)';
  return 'var(--orange)';
}
