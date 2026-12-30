import { beforeAll, describe, expect, it } from 'vitest';
import { balance } from '../../src/core/content';
import { heartsOf } from '../../src/core/friendship';
import { newZoo } from '../../src/core/state';
import { Zoo } from '../../src/core/zoo';
import { canGoOn, playFor, type Diary } from './players';

const PLAYERS = 60;
const SESSIONS = 10;
const crowd = (kind: 'caring' | 'average') =>
  Array.from({ length: PLAYERS }, (_, i) => playFor(kind, SESSIONS, i + 1));
const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!;

let caring: Diary[];
let average: Diary[];
beforeAll(() => {
  caring = crowd('caring');
  average = crowd('average');
}, 60_000);

it('a caring player never loses a heart', () => {
  expect(caring.map((d) => d.heartsLost)).toEqual(caring.map(() => 0));
});

describe('an average player', () => {
  it('can afford something new within about 3 to 4 minutes, first purchase included', () => {
    expect(middle(average.flatMap((d) => d.waits))).toBeLessThanOrEqual(4);
    expect(middle(average.map((d) => d.waits[0]!))).toBeLessThanOrEqual(4);
    expect(middle(average.map((d) => Math.max(...d.waits)))).toBeLessThanOrEqual(5);
  });

  it('hatches all 8 dinos in about 6 to 10 sessions, a new egg every 1 to 2', () => {
    const done = average.map((d) => d.allEight ?? Infinity);
    expect(middle(done)).toBeGreaterThanOrEqual(6);
    expect(middle(done)).toBeLessThanOrEqual(8);
    expect(done.filter((n) => n <= 10).length / PLAYERS).toBeGreaterThanOrEqual(0.95);
    // Not all at once either: some eggs are left after the third session.
    expect(middle(average.map((d) => d.eggSessions.filter((s) => s <= 3).length))).toBeLessThanOrEqual(4);
  });
});

describe('an ignoring player', () => {
  it('loses hearts from a full zoo, but never the last one, and nothing she owns', () => {
    const start = caring.find((d) => d.allEight)!.zoo;
    for (const dino of start.dinos) Object.assign(dino, { points: 200, bestHearts: 5 });
    const end = playFor('ignoring', 5, 1, start);
    expect(end.heartsLost).toBe(3 * 4);
    expect(end.lowestHearts).toBe(1);
    expect(end.zoo.dinos.filter((d) => d.awake).map((d) => heartsOf(d.points))).toEqual([1, 1, 1]);
    // The napping ones didn't mind.
    expect(end.zoo.dinos.filter((d) => !d.awake).every((d) => heartsOf(d.points) === 5)).toBe(true);
    expect(end.zoo.dinos.every((d) => d.bestHearts === 5)).toBe(true);
    expect(end.zoo.toys).toEqual(start.toys);
    expect(end.stuck).toBe(0);
  });
});

it('nobody is ever stuck, even with no coins', () => {
  expect([...caring, ...average].map((d) => d.stuck).filter((n) => n > 0)).toEqual([]);
  // Prove the check can fail: a zoo where every dino naps has nothing to do.
  const zoo = new Zoo(newZoo());
  zoo.chooseStarter('trex');
  zoo.hatch('trex');
  expect(canGoOn(zoo.state)).toBe(true);
  zoo.state.dinos[0]!.awake = false;
  expect(canGoOn(zoo.state)).toBe(false);
  expect(balance.needs.maxAwake).toBe(3);
});
