import { Platform } from 'react-native';
import { backendUrl } from './config';
import { demoAnswer, demoCoach } from './demoCoach';
import type { CoachKind, CoachResult, QuietBlock } from './types';
/**
 * Live route: serverless POST /api/coach (api/coach.js on Vercel,
 * Gemini gemini-3.5-flash-lite server side). On web the endpoint is
 * same origin on Vercel; native builds use EXPO_PUBLIC_API_URL when
 * set. Any failure falls back to the labelled DEMO on-device engine.
 */
function coachEndpoint(): string | null {
  if (backendUrl) return backendUrl + '/api/coach';
  if (Platform.OS === 'web') return '/api/coach';
  return null;
}
async function postCoach(body: Record<string, unknown>): Promise<{ message?: string; tips?: string[]; source?: string } | null> {
  const url = coachEndpoint();
  if (!url) return null;
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) return null;
    return (await res.json()) as { message?: string; tips?: string[]; source?: string };
  } catch { return null; }
}
export async function coachMessage(kind: CoachKind, block: QuietBlock, note: string): Promise<CoachResult> {
  const data = await postCoach({ kind, block, note });
  if (data?.message) return { message: data.message, tips: data.tips ?? [], source: data.source === 'live' ? 'live' : 'demo' };
  return demoCoach(kind, block, note);
}
export async function coachAnswer(question: string, block: QuietBlock): Promise<{ text: string; source: 'live' | 'demo' }> {
  const data = await postCoach({ kind: 'ritual', block, note: question });
  if (data?.message && data.source === 'live') return { text: data.message, source: 'live' };
  return { text: demoAnswer(question, block), source: 'demo' };
}
