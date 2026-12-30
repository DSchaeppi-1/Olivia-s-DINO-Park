import { describe, expect, it } from 'vitest';
import lines from '../../src/content/lines.json';
import words from '../../src/content/words.json';
import { CoinCount } from '../../src/ui/coinCount';
import { HintLadder } from '../../src/ui/HintLadder';
import { Narrator } from '../../src/ui/Narrator';
import { ParentQuestion } from '../../src/ui/parentQuestion';

describe('help that grows', () => {
  const setup = () => {
    const seen: (number | string)[] = [];
    const ladder = new HintLadder((n) => seen.push(n), () => seen.push('calm'));
    const wait = (seconds: number) => {
      for (let i = 0; i < Math.round(seconds * 10); i += 1) ladder.tick(100);
    };
    return { seen, ladder, wait };
  };

  it('comes at 7, 14 and 21 seconds, then goes calm at 50', () => {
    const { seen, ladder, wait } = setup();
    ladder.start();
    const log: unknown[] = [];
    for (const step of [6.8, 0.4, 6.6, 0.4, 6.6, 0.4, 28.4, 0.8, 300]) {
      wait(step);
      log.push([...seen]);
    }
    expect(log).toEqual([[], [1], [1], [1, 2], [1, 2], [1, 2, 3], [1, 2, 3], [1, 2, 3, 'calm'], [1, 2, 3, 'calm']]);
    expect(ladder.calm).toBe(true);
  });

  it('starts over at any touch', () => {
    const { seen, ladder, wait } = setup();
    ladder.start();
    wait(13);
    ladder.touch();
    wait(6.5);
    expect(seen).toEqual([1]);
    wait(1);
    expect(seen).toEqual([1, 1]);
  });

  it('gives no help before a question or after it is stopped', () => {
    const { seen, ladder, wait } = setup();
    wait(60);
    ladder.start();
    ladder.stop();
    wait(60);
    expect(seen).toEqual([]);
  });

  it('does not count the tablet sleeping as thinking', () => {
    const { seen, ladder } = setup();
    ladder.start();
    ladder.tick(3_600_000);
    expect(seen).toEqual([]);
  });
});

describe('the narrator', () => {
  const setup = () => {
    let now = 0;
    let most = 0;
    const log: string[] = [];
    const narrator = new Narrator({
      start: (line) => {
        log.push(line);
        most = Math.max(most, ++now);
        let open = true;
        return { ms: 500, stop: () => { if (open) now -= 1; open = false; } };
      },
    });
    const wait = (ms: number) => {
      for (let i = 0; i < ms / 10; i += 1) narrator.tick(10);
    };
    return { narrator, log, wait, now: () => now, most: () => most };
  };

  it('never has two voices at once, however it is interrupted', () => {
    const { narrator, wait, now, most } = setup();
    for (let i = 0; i < 200; i += 1) {
      narrator.say(i % 3 ? 'a' : ['a', 'b', 'c']);
      wait((i * 37) % 900);
      if (i % 7 === 0) narrator.stop();
    }
    wait(5000);
    expect(most()).toBe(1);
    expect(now()).toBe(0);
    expect(narrator.speaking).toBe(false);
  });

  it('says parts in order with a pause between, then reports once', () => {
    const { narrator, log, wait } = setup();
    const parts: number[] = [];
    let done = 0;
    narrator.say(['d', 'i', 'g'], { gapMs: 200, onPart: (i) => parts.push(i), onDone: () => (done += 1) });
    wait(490);
    expect(parts).toEqual([0]);
    wait(100);
    expect(parts).toEqual([0]);
    wait(120);
    expect(parts).toEqual([0, 1]);
    wait(5000);
    expect(log).toEqual(['d', 'i', 'g']);
    expect(done).toBe(1);
  });

  it('forgets what an interrupted speech was waiting for', () => {
    const { narrator, wait } = setup();
    let done = 0;
    narrator.say('a', { onDone: () => (done += 1) });
    narrator.say('b');
    wait(2000);
    expect(done).toBe(0);
  });

  it('can start a new speech from the end of the last', () => {
    const { narrator, log, wait } = setup();
    narrator.say('a', { onDone: () => narrator.say('b') });
    wait(700);
    expect(log).toEqual(['a', 'b']);
    expect(narrator.speaking).toBe(true);
  });
});

it('counts coins in one by one and stops at the price', () => {
  const count = new CoinCount(3);
  expect([count.add(), count.add()]).toEqual([1, 2]);
  expect(count.paid).toBe(false);
  expect(count.add()).toBe(3);
  expect(count.paid).toBe(true);
  expect(count.add()).toBeUndefined();
  expect(count.count).toBe(3);
});

it('lets in only the right answer, which always has two digits', () => {
  for (let a = 0; a < 6; a += 1) {
    for (let b = 0; b < 6; b += 1) {
      const rolls = [a / 6, b / 6];
      const ask = () => new ParentQuestion(() => rolls.shift() ?? rolls.push(a / 6, b / 6));
      const question = ask();
      const answer = question.a * question.b;
      expect(answer).toBeGreaterThanOrEqual(10);
      expect(answer).toBeLessThan(100);
      expect(question.type(Math.floor(answer / 10))).toBeUndefined();
      expect(question.type(answer % 10)).toBe(true);
    }
  }
  const wrong = new ParentQuestion(() => 0);
  wrong.type(1);
  expect(wrong.type(7)).toBe(false);
});

it('speaks in 8 words or fewer', () => {
  for (const [id, line] of Object.entries(lines)) expect(line.split(' ').length, id).toBeLessThanOrEqual(8);
});

it('has a sound for every part of every word', () => {
  for (const [id, { parts, sounds }] of Object.entries(words)) {
    expect(sounds.length, id).toBe(parts.length);
    expect(parts.join('').toLowerCase()).toBe(id);
  }
});
