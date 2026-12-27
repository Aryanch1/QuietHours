import { clockLabel, ritualSteps } from './quiet';
import type { CoachKind, CoachResult, QuietBlock } from './types';

/** Labelled DEMO coach: plain-words ritual plans over the block data. */
export function demoCoach(kind: CoachKind, block: QuietBlock, note: string): CoachResult {
  const title = block.title.replace(/^Demo:\s*/i, '').trim() || 'quiet block';
  const who = block.members.filter(Boolean).join(', ') || 'everyone at home';
  const when = clockLabel(block.startMinutes) + ' for ' + block.durationMin + ' minutes';
  let message: string;
  if (kind === 'invite') {
    message = 'Hi ' + who + ', tonight at ' + clockLabel(block.startMinutes) + ' we are trying a phone free block: '
      + title + ', ' + block.durationMin + ' minutes. Phones go in the basket, and we will '
      + (block.ritual.trim() ? block.ritual.trim().toLowerCase() : 'make tea and talk') + '. '
      + 'Real emergencies still count, just say so. Hope you can join.';
  } else if (kind === 'gentle') {
    message = 'Missed a night? That is normal, and it does not erase the good ones. '
      + 'Shrink tonight to the easiest version: ' + when + ', ' + who + ', '
      + (block.ritual.trim() ? block.ritual.trim().toLowerCase() : 'tea and one card game') + '. '
      + 'A short block you finish beats a long one you skip.';
  } else {
    message = 'Tonight: ' + title + ' at ' + when + ' with ' + who + '. '
      + ritualSteps(block).join(' ');
  }
  if (note.trim()) message += ' ' + note.trim();
  return {
    message,
    tips: [
      'Agree the emergency rule before phones go away, so nobody has to guess.',
      'One basket or drawer for every phone, in another room if you can.',
      'End on time. A block that ends when promised is easy to say yes to tomorrow.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, block: QuietBlock): string {
  const q = question.toLowerCase();
  if (q.includes('emergency') || q.includes('urgent')) {
    return 'Agree it together first: real emergencies always break the block, and nobody apologises for one. Everything else can wait ' + block.durationMin + ' minutes.';
  }
  if (q.includes('streak') || q.includes('miss')) {
    return 'The streak is gentle on purpose. It counts consecutive days with a finished block, and one missed night just starts a fresh run.';
  }
  if (q.includes('when') || q.includes('start') || q.includes('time')) {
    return block.title + ' starts at ' + clockLabel(block.startMinutes) + ' and runs ' + block.durationMin + ' minutes.';
  }
  return 'For ' + block.title + ', keep it simple: ' + ritualSteps(block)[1];
}
