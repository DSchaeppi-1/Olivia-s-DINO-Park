import { balance, dinoInfo, dinos, gameIds, toys } from '../../src/core/content';
import { heartsOf } from '../../src/core/friendship';
import { isHungry } from '../../src/core/needs';
import { pack, unpack } from '../../src/core/save';
import type { ZooState } from '../../src/core/state';
import { Zoo } from '../../src/core/zoo';

export type Kind = 'caring' | 'average' | 'ignoring';

export interface Diary {
  /** Minute of each shop purchase: toys, pens and eggs. */
  bought: number[];
  /** Minute of everything she paid for, snacks and special food included. */
  paidFor: number[];
  /** Minutes from each shop purchase until she could afford something new. */
  waits: number[];
  /** Session number in which each bought egg was bought, from 1. */
  eggSessions: number[];
  /** Session in which all 8 dinos were hatched. */
  allEight: number | undefined;
  heartsLost: number;
  lowestHearts: number;
  /** Times when no free thing was left to do that leads to a coin. */
  stuck: number;
  minutes: number;
  /** The zoo at the end. */
  zoo: ZooState;
}

/** Could she buy a toy, pen or egg right now? */
function canBuy(zoo: Zoo): boolean {
  const { coins, pens } = zoo.state;
  const { pen, egg } = balance.economy;
  const animals = zoo.state.dinos.length + zoo.state.eggs.length;
  return (
    toys.some((t) => !zoo.state.toys.includes(t.id) && t.price <= coins) ||
    (animals < dinos.length && (animals < pens ? egg : pen) <= coins)
  );
}

/** With no coins at all, can she still care for a dino, feed it, and earn a coin? Tried on a copy. */
export function canGoOn(state: ZooState): boolean {
  const copy = new Zoo(structuredClone(state));
  copy.state.coins = 0;
  copy.state.visitors = 1;
  const dino = copy.state.dinos.find((d) => d.awake);
  if (!dino || !copy.pet(dino.id).ok) return false;
  if (isHungry(dino) && !copy.feed(dino.id).ok) return false;
  const shown = copy.perform(dino.id, 'wave');
  return shown.ok && shown.paid > 0;
}

/** Small repeatable random numbers, so a failure can be replayed. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * caring: looks after whoever is hungry first, then plays.
 * average: wanders, notices a hungry dino about half the time, sometimes just watches.
 * ignoring: stays in the zoo and does nothing at all.
 */
export function playFor(kind: Kind, sessions: number, seed: number, start?: ZooState): Diary {
  const rnd = random(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)]!;
  let zoo = new Zoo(start && structuredClone(start));
  const diary: Diary = {
    bought: [], paidFor: [], waits: [], eggSessions: [], allEight: undefined,
    heartsLost: 0, lowestHearts: 5, stuck: 0, minutes: sessions * balance.session.minutes, zoo: zoo.state,
  };
  if (!start) {
    zoo.chooseStarter(pick(dinos.filter((d) => d.starter)).id);
    zoo.hatch(zoo.state.eggs[0]!.id);
  }

  let minute = 0;
  let waitingSince: number | undefined = 0;
  const pass = (seconds: number, mode: 'zoo' | 'game' = 'zoo') => {
    for (let i = 0; i < seconds; i += 1) {
      const before = zoo.state.dinos.map((d) => heartsOf(d.points));
      zoo.advance(1, mode);
      zoo.state.dinos.forEach((d, n) => {
        const now = heartsOf(d.points);
        diary.lowestHearts = Math.min(diary.lowestHearts, now);
        if (now < before[n]!) diary.heartsLost += 1;
      });
      minute += 1 / 60;
    }
    if (waitingSince !== undefined && canBuy(zoo)) {
      diary.waits.push(minute - waitingSince);
      waitingSince = undefined;
    }
    if (zoo.state.coins < 0 || !canGoOn(zoo.state)) diary.stuck += 1;
  };
  const paid = (result: { ok: boolean }) => result.ok && diary.paidFor.push(minute);
  const bought = () => {
    diary.paidFor.push(minute);
    diary.bought.push(minute);
    waitingSince = minute;
  };

  const shop = (session: number) => {
    // She saves up for an egg half the time, otherwise she buys what she sees.
    const toy = toys.filter((t) => !zoo.state.toys.includes(t.id) && t.price <= zoo.state.coins);
    const wantsEgg = zoo.eggsForSale().length > 0;
    if (toy.length > 0 && (!wantsEgg || rnd() < 0.35)) {
      if (zoo.buyToy(pick(toy).id).ok) bought();
      return;
    }
    if (!wantsEgg) return;
    const id = pick(zoo.eggsForSale());
    const egg = zoo.buyEgg(id);
    if (egg.ok) {
      bought();
      diary.eggSessions.push(session);
      pass(40);
      zoo.hatch(id);
    } else if (egg.why === 'needPen' && zoo.buyPen().ok) {
      bought();
    }
  };

  for (let session = 1; session <= sessions; session += 1) {
    // Every session starts from a saved game, like the real one.
    zoo = new Zoo(unpack(pack(zoo.state)) as ZooState);
    const end = session * balance.session.minutes;
    while (minute < end - 0.01) {
      if (kind === 'ignoring') {
        pass(10);
        continue;
      }
      const awake = zoo.state.dinos.filter((d) => d.awake);
      const hungry = awake.filter(isHungry);
      if (hungry.length > 0 && (kind === 'caring' || rnd() < 0.5)) {
        const dino = pick(hungry).id;
        if (rnd() < 0.25) paid(zoo.feed(dino, 'favourite'));
        zoo.feed(dino);
        pass(15);
        continue;
      }
      const dino = pick(awake).id;
      const roll = rnd();
      if (roll < 0.12) {
        const ticket = zoo.startRound(pick(gameIds));
        pass(60 + Math.floor(rnd() * 60), 'game');
        zoo.finishRound(ticket, Math.floor(rnd() * 3));
      } else if (roll < 0.32) {
        zoo.perform(dino, zoo.tricks(dino).at(-1)!);
        pass(12);
      } else if (roll < 0.4) {
        paid(zoo.snack(dino));
        pass(8);
      } else if (roll < 0.52) {
        zoo.pet(dino);
        pass(8);
      } else if (roll < 0.6) {
        zoo.kiss(dino);
        pass(6);
      } else if (roll < 0.7 && zoo.state.toys.length > 0) {
        const loved = dinoInfo(dino)!.favouriteToy;
        zoo.play(dino, zoo.state.toys.includes(loved) ? loved : pick(zoo.state.toys));
        pass(12);
      } else if (roll < 0.78) {
        shop(session);
        pass(15);
      } else if (roll < 0.82) {
        zoo.wake(pick(zoo.state.dinos).id);
        pass(5);
      } else {
        pass(10);
      }
    }
    if (diary.allEight === undefined && zoo.state.dinos.length === dinos.length) diary.allEight = session;
  }
  diary.zoo = zoo.state;
  return diary;
}
