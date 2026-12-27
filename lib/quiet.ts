import type { BlockInput, QuietBlock } from './types';

/** Pure quiet block engine: dates, dial math, streaks, validation. */
export function parseISODate(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d.getTime();
}
export function toISODate(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function todayISO(now: number = Date.now()): string { return toISODate(now); }
export function addDaysISO(iso: string, days: number): string | null {
  const t = parseISODate(iso); if (t === null) return null;
  const d = new Date(t); d.setDate(d.getDate() + days); return toISODate(d.getTime());
}
export function clockLabel(startMinutes: number): string {
  const mins = ((Math.round(startMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return h + ':' + String(mins % 60).padStart(2, '0') + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function endMinutes(block: Pick<QuietBlock, 'startMinutes' | 'durationMin'>): number {
  return block.startMinutes + block.durationMin;
}
export function blockStartAt(block: Pick<QuietBlock, 'dateISO' | 'startMinutes'>): number | null {
  const t = parseISODate(block.dateISO); if (t === null) return null;
  return t + block.startMinutes * 60000;
}
export type BlockPhase = 'upcoming' | 'live' | 'past' | 'done';
export function phaseFor(block: QuietBlock, now: number = Date.now()): BlockPhase {
  if (block.done) return 'done';
  const start = blockStartAt(block); if (start === null) return 'upcoming';
  if (now < start) return 'upcoming';
  if (now < start + block.durationMin * 60000) return 'live';
  return 'past';
}
/** Fraction of the block elapsed, 0 before start and 1 after the end. Drives the moon arc. */
export function progressFor(block: QuietBlock, now: number = Date.now()): number {
  const start = blockStartAt(block); if (start === null || block.durationMin <= 0) return 0;
  return Math.max(0, Math.min(1, (now - start) / (block.durationMin * 60000)));
}
/** Tonight's block: earliest not done block dated today, else the next upcoming one. */
export function tonightBlock(blocks: QuietBlock[], now: number = Date.now()): QuietBlock | null {
  const today = todayISO(now);
  const open = blocks.filter((b) => !b.done && parseISODate(b.dateISO) !== null);
  const todays = open.filter((b) => b.dateISO === today).sort((a, b) => a.startMinutes - b.startMinutes);
  if (todays.length) return todays[0];
  const future = open.filter((b) => b.dateISO > today)
    .sort((a, b) => (a.dateISO < b.dateISO ? -1 : a.dateISO > b.dateISO ? 1 : a.startMinutes - b.startMinutes));
  return future[0] ?? null;
}
export function planOrder(blocks: QuietBlock[]): QuietBlock[] {
  return [...blocks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.dateISO !== b.dateISO) return a.dateISO < b.dateISO ? -1 : 1;
    return a.startMinutes - b.startMinutes;
  });
}
/** Gentle streak: consecutive days with a completed block, ending today or yesterday. */
export function streakDays(blocks: QuietBlock[], now: number = Date.now()): number {
  const doneDays = new Set(blocks.filter((b) => b.done).map((b) => b.dateISO));
  let cursor = todayISO(now);
  if (!doneDays.has(cursor)) {
    const yesterday = addDaysISO(cursor, -1);
    if (!yesterday || !doneDays.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (doneDays.has(cursor)) {
    streak += 1;
    const prev = addDaysISO(cursor, -1);
    if (!prev) break;
    cursor = prev;
  }
  return streak;
}
export function totalQuietMinutes(blocks: QuietBlock[]): number {
  return blocks.filter((b) => b.done).reduce((sum, b) => sum + b.durationMin, 0);
}
export interface Summary { tonight: QuietBlock | null; streak: number; completed: number; minutes: number; upcoming: number; }
export function summarize(blocks: QuietBlock[], now: number = Date.now()): Summary {
  return {
    tonight: tonightBlock(blocks, now),
    streak: streakDays(blocks, now),
    completed: blocks.filter((b) => b.done).length,
    minutes: totalQuietMinutes(blocks),
    upcoming: blocks.filter((b) => phaseFor(b, now) === 'upcoming' || phaseFor(b, now) === 'live').length,
  };
}
export function validateBlock(input: BlockInput): string[] {
  const errors: string[] = [];
  if (!input.title.trim()) errors.push('Give the block a title.');
  if (parseISODate(input.dateISO) === null) errors.push('Pick a valid date (yyyy-mm-dd).');
  if (!Number.isFinite(input.startMinutes) || input.startMinutes < 0 || input.startMinutes > 1439) errors.push('Pick a start time.');
  if (!Number.isFinite(input.durationMin) || input.durationMin < 10 || input.durationMin > 480) errors.push('Duration must be 10 to 480 minutes.');
  if (input.members.filter((m) => m.trim()).length === 0) errors.push('Add at least one person who joins.');
  return errors;
}
export function ritualSteps(block: Pick<QuietBlock, 'title' | 'durationMin' | 'members' | 'ritual'>): string[] {
  const who = block.members.filter(Boolean).join(', ') || 'everyone';
  const warm = Math.max(5, Math.round(block.durationMin * 0.15));
  const main = Math.max(10, block.durationMin - warm * 2);
  return [
    'Phones in the basket, notifications off. ' + who + ' agree what counts as an emergency.',
    'First ' + warm + ' minutes: ' + (block.ritual.trim() || 'tea and settling in') + '.',
    'Middle ' + main + ' minutes: stay with it, no checking the time on a phone.',
    'Last ' + warm + ' minutes: one good thing from the evening each, then phones back.',
  ];
}
