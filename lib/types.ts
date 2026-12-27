import Constants from 'expo-constants';

export interface QuietBlock {
  id: string;
  title: string;
  /** Day the block happens, ISO yyyy-mm-dd. */
  dateISO: string;
  /** Start time, minutes after midnight (0 to 1439). */
  startMinutes: number;
  durationMin: number;
  /** Who joins, display names. */
  members: string[];
  ritual: string;
  done: boolean;
  demo?: boolean;
  savedAt: number;
  completedAt: number | null;
}
export type BlockInput = Omit<QuietBlock, 'id' | 'savedAt' | 'demo' | 'completedAt' | 'done'>;

export const DURATION_OPTIONS: number[] = [30, 45, 60, 90, 120];
export const START_OPTIONS: { label: string; minutes: number }[] = [
  { label: '6:00 PM', minutes: 18 * 60 },
  { label: '7:00 PM', minutes: 19 * 60 },
  { label: '8:00 PM', minutes: 20 * 60 },
  { label: '8:30 PM', minutes: 20 * 60 + 30 },
  { label: '9:00 PM', minutes: 21 * 60 },
  { label: '9:30 PM', minutes: 21 * 60 + 30 },
];
export const RITUAL_IDEAS: string[] = [
  'Tea and a card game',
  'Read aloud, one chapter',
  'Cook together, music on',
  'Walk around the block',
  'Board game, loser washes up',
  'Draw, journal, or stretch',
];
export type HistoryKind = 'coach' | 'block';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'ritual' | 'invite' | 'gentle';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'ritual', label: 'Ritual plan for tonight' },
  { id: 'invite', label: 'Kind invite message' },
  { id: 'gentle', label: 'Gentle restart after a miss' },
];
export const DISCLAIMER = 'QuietHours is a household planning aid for shared phone free time. It makes no medical or health claims. Keep phones reachable for real emergencies, and agree together what counts as one.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. Blocks, the moon dial, streaks, saved plans and history work fully on device either way. Demo blocks are labelled DEMO and are not real plans.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
