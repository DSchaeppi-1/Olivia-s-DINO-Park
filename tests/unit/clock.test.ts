import { expect, it } from 'vitest';
import { PlayClock } from '../../src/core/clock';
import { Session } from '../../src/core/session';

function setup() {
  const at = { ms: 5000 };
  const seen: [number, string][] = [];
  const clock = new PlayClock(() => at.ms, (s, mode) => seen.push([s, mode]));
  return { at, seen, clock };
}

it('counts only while she plays, and knows zoo time from mini-game time', () => {
  const { at, seen, clock } = setup();
  at.ms += 500;
  clock.tick();
  expect(seen).toEqual([]);
  clock.setMode('zoo');
  at.ms += 250;
  clock.setMode('game');
  at.ms += 500;
  clock.setMode('paused');
  at.ms += 900;
  clock.tick();
  expect(seen).toEqual([[0.25, 'zoo'], [0.5, 'game']]);
  expect(clock.mode).toBe('paused');
});

it('does not count 12 hours asleep, or a clock that jumps back', () => {
  const { at, seen, clock } = setup();
  clock.setMode('zoo');
  at.ms += 12 * 3600 * 1000;
  clock.tick();
  expect(seen).toEqual([[1, 'zoo']]);
  at.ms -= 60_000;
  clock.tick();
  at.ms += 100;
  clock.tick();
  expect(seen).toEqual([[1, 'zoo'], [0.1, 'zoo']]);
});

it('starts bedtime at 20 minutes, never in the middle of something', () => {
  const session = new Session();
  session.advance(20 * 60 - 1);
  expect(session.bedtime).toBe(false);
  const hatched = session.hold();
  const toyDone = session.hold();
  session.advance(300);
  expect(session.bedtime).toBe(false);
  hatched();
  hatched();
  expect(session.bedtime).toBe(false);
  toyDone();
  expect(session.bedtime).toBe(true);
  session.setMinutes(30);
  expect(session.bedtime).toBe(false);
  session.setMinutes(10);
  expect(session.bedtime).toBe(true);
  session.restart();
  expect(session.bedtime).toBe(false);
});
