// Node test for the QuietHours block engine (lib/quiet.ts).
// Run: node tests/quiet.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import {
  addDaysISO, clockLabel, endMinutes, phaseFor, planOrder, progressFor,
  ritualSteps, streakDays, summarize, tonightBlock, totalQuietMinutes, validateBlock,
} from '../lib/quiet.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }

const NOW = new Date(2026, 11, 27, 19, 30).getTime(); // 2026-12-27 7:30 PM local
const mk = (id, extra) => ({
  id, title: id, dateISO: '2026-12-27', startMinutes: 20 * 60, durationMin: 60,
  members: ['Alex', 'Sam'], ritual: 'Tea and a card game',
  done: false, savedAt: 0, completedAt: null, ...extra,
});

check('clock label and end minutes', () => {
  assert.equal(clockLabel(20 * 60), '8:00 PM');
  assert.equal(clockLabel(0), '12:00 AM');
  assert.equal(clockLabel(12 * 60 + 30), '12:30 PM');
  assert.equal(clockLabel(1440 + 60), '1:00 AM');
  assert.equal(endMinutes(mk('a')), 21 * 60);
});
check('date helpers handle month edges and bad input', () => {
  assert.equal(addDaysISO('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysISO('2026-03-01', -1), '2026-02-28');
  assert.equal(addDaysISO('not-a-date', 1), null);
  assert.equal(addDaysISO('2026-02-30', 1), null);
});
check('phase and progress around tonight', () => {
  assert.equal(phaseFor(mk('a'), NOW), 'upcoming');
  assert.equal(phaseFor(mk('a', { startMinutes: 19 * 60 }), NOW), 'live');
  assert.equal(phaseFor(mk('a', { startMinutes: 17 * 60 }), NOW), 'past');
  assert.equal(phaseFor(mk('a', { done: true }), NOW), 'done');
  assert.equal(progressFor(mk('a', { startMinutes: 19 * 60 }), NOW), 0.5);
  assert.equal(progressFor(mk('a'), NOW), 0);
});
check('tonight picks today first, then next upcoming', () => {
  const blocks = [
    mk('tomorrow', { dateISO: '2026-12-28', startMinutes: 18 * 60 }),
    mk('tonight-late', { startMinutes: 21 * 60 }),
    mk('tonight', {}),
    mk('done-today', { startMinutes: 18 * 60, done: true }),
  ];
  assert.equal(tonightBlock(blocks, NOW).id, 'tonight');
  assert.equal(tonightBlock([blocks[0]], NOW).id, 'tomorrow');
  assert.equal(tonightBlock([], NOW), null);
});
check('plan order soonest first, done last', () => {
  const ordered = planOrder([
    mk('done1', { dateISO: '2026-12-20', done: true }),
    mk('later', { dateISO: '2026-12-29' }),
    mk('soon', {}),
  ]).map((b) => b.id);
  assert.deepEqual(ordered, ['soon', 'later', 'done1']);
});
check('gentle streak counts back from today or yesterday', () => {
  const done = (d) => mk(d, { dateISO: d, done: true });
  assert.equal(streakDays([done('2026-12-27'), done('2026-12-26'), done('2026-12-25')], NOW), 3);
  assert.equal(streakDays([done('2026-12-26'), done('2026-12-25')], NOW), 2);
  assert.equal(streakDays([done('2026-12-24')], NOW), 0);
  assert.equal(streakDays([], NOW), 0);
});
check('summary totals', () => {
  const s = summarize([mk('a'), mk('b', { dateISO: '2026-12-26', done: true, durationMin: 45 })], NOW);
  assert.equal(s.tonight.id, 'a');
  assert.equal(s.streak, 1);
  assert.equal(s.completed, 1);
  assert.equal(s.minutes, 45);
  assert.equal(s.upcoming, 1);
  assert.equal(totalQuietMinutes([mk('x', { done: true }), mk('y')]), 60);
});
check('validation catches bad input', () => {
  assert.deepEqual(validateBlock(mk('ok')), []);
  assert.ok(validateBlock(mk('x', { title: ' ' })).length >= 1);
  assert.ok(validateBlock(mk('x', { dateISO: '27/12/2026' })).length >= 1);
  assert.ok(validateBlock(mk('x', { durationMin: 5 })).length >= 1);
  assert.ok(validateBlock(mk('x', { members: [] })).length >= 1);
});
check('ritual steps split the block into warm, main, close', () => {
  const steps = ritualSteps(mk('a'));
  assert.equal(steps.length, 4);
  assert.ok(steps[0].includes('Alex, Sam'));
  assert.ok(steps[1].includes('Tea and a card game'));
});

console.log(passed + ' checks passed');
