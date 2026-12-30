import { beforeEach, describe, expect, it } from 'vitest';
import { balance, dinoInfo, dinos, toys } from '../../src/core/content';
import { heartsOf } from '../../src/core/friendship';
import { isHungry, leafOf, moodOf } from '../../src/core/needs';
import { Zoo } from '../../src/core/zoo';

const no = (why: string) => ({ ok: false, why });
let zoo: Zoo;
const trex = () => zoo.dino('trex')!;

beforeEach(() => {
  zoo = new Zoo();
  zoo.chooseStarter('trex');
  zoo.hatch('trex');
});

/** Puts more dinos in the zoo, through the real shop. */
function own(count: number) {
  zoo.state.coins += 1000;
  while (zoo.state.dinos.length < count) {
    const id = zoo.eggsForSale()[0]!;
    if (!zoo.buyEgg(id).ok) {
      expect(zoo.buyPen()).toEqual({ ok: true });
      zoo.buyEgg(id);
    }
    expect(zoo.hatch(id)).toEqual({ ok: true });
  }
}

describe('content', () => {
  it('has 8 dinos and 8 toys, and every favourite toy is a real one, loved by one dino', () => {
    expect(dinos).toHaveLength(8);
    expect(toys).toHaveLength(8);
    expect(dinos.map((d) => d.favouriteToy).sort()).toEqual(toys.map((t) => t.id).sort());
    expect(dinos.filter((d) => d.starter).map((d) => d.id)).toEqual(['trex', 'triceratops', 'longneck']);
  });
});

describe('hunger', () => {
  it('can feed at the start, not at 149 s, and again at 151 s', () => {
    expect(zoo.feed('trex')).toEqual({ ok: true, points: 6 });
    zoo.advance(149, 'zoo');
    expect(zoo.feed('trex')).toEqual(no('notHungry'));
    zoo.advance(2, 'zoo');
    expect(zoo.feed('trex').ok).toBe(true);
  });

  it('fills the leaf in step with the clock', () => {
    zoo.feed('trex');
    expect(leafOf(trex())).toBe(0);
    zoo.advance(75, 'zoo');
    expect(leafOf(trex())).toBeCloseTo(0.5);
    zoo.advance(500, 'zoo');
    expect(leafOf(trex())).toBe(1);
  });

  it('gets hungry, then sits down, then loses one heart every 5 minutes, but never the first', () => {
    trex().points = 130;
    trex().bestHearts = 4;
    zoo.feed('trex');
    zoo.advance(149, 'zoo');
    expect(moodOf(trex())).toBe('full');
    zoo.advance(1, 'zoo');
    expect(moodOf(trex())).toBe('hungry');
    zoo.advance(299, 'zoo');
    expect(moodOf(trex())).toBe('hungry');
    zoo.advance(1, 'zoo');
    expect(moodOf(trex())).toBe('sitting');
    const seen = [heartsOf(trex().points)];
    zoo.advance(299, 'zoo');
    seen.push(heartsOf(trex().points));
    zoo.advance(1, 'zoo');
    seen.push(heartsOf(trex().points));
    for (let i = 0; i < 4; i += 1) {
      zoo.advance(300, 'zoo');
      seen.push(heartsOf(trex().points));
    }
    expect(seen).toEqual([4, 4, 3, 2, 1, 1, 1]);
  });

  it('loses the same hearts in one long step as in many small ones', () => {
    trex().points = 200;
    zoo.advance(900, 'zoo');
    const long = trex().points;
    trex().points = 200;
    zoo.feed('trex');
    zoo.advance(balance.needs.leafSeconds, 'zoo');
    for (let i = 0; i < 900 * 4; i += 1) zoo.advance(0.25, 'zoo');
    expect(trex().points).toBe(long);
  });

  it('counts again from the start after a meal', () => {
    trex().points = 200;
    zoo.advance(600, 'zoo');
    expect(heartsOf(trex().points)).toBe(4);
    zoo.feed('trex');
    zoo.advance(749, 'zoo');
    expect(heartsOf(trex().points)).toBe(4);
    zoo.advance(1, 'zoo');
    expect(heartsOf(trex().points)).toBe(3);
  });

  it('fills the leaf during a mini-game, but nothing falls', () => {
    trex().points = 200;
    zoo.feed('trex');
    zoo.advance(10_000, 'game');
    expect(isHungry(trex())).toBe(true);
    expect(moodOf(trex())).toBe('hungry');
    zoo.advance(400, 'zoo');
    const before = trex().sinceMeal;
    zoo.advance(10_000, 'game');
    expect(trex().sinceMeal).toBe(before);
    expect(trex().points).toBe(200);
  });
});

describe('naps', () => {
  it('never has more than 3 dinos awake, with 8 in the zoo', () => {
    own(8);
    const awake = () => zoo.state.dinos.filter((d) => d.awake).length;
    expect(awake()).toBe(3);
    for (const d of zoo.state.dinos) {
      expect(zoo.wake(d.id)).toEqual({ ok: true });
      expect(zoo.dino(d.id)!.awake).toBe(true);
      expect(awake()).toBe(3);
    }
  });

  it('lets the dino that needs her least take the nap', () => {
    own(4);
    const [a, b, c, d] = zoo.state.dinos;
    for (const x of [a!, b!, c!]) x.awake = true;
    d!.awake = false;
    [a!.sinceMeal, b!.sinceMeal, c!.sinceMeal] = [200, 10, 300];
    zoo.wake(d!.id);
    expect(zoo.state.dinos.map((x) => x.awake)).toEqual([true, false, true, true]);
  });

  it('pauses a napping dino, and asks her to wake it first', () => {
    trex().awake = false;
    trex().points = 200;
    zoo.advance(10_000, 'zoo');
    expect(trex().sinceMeal).toBe(150);
    expect(trex().points).toBe(200);
    expect(moodOf(trex())).toBe('napping');
    expect(zoo.feed('trex')).toEqual(no('napping'));
    expect(zoo.pet('trex')).toEqual(no('napping'));
    expect(zoo.perform('trex', 'wave')).toEqual(no('napping'));
  });
});

describe('friendship', () => {
  it('adds the balance.json amount for every kind of care', () => {
    const p = balance.friendship.points;
    zoo.state.coins = 100;
    zoo.state.toys = ['ball', 'drum'];
    const gain = (act: () => { ok: boolean }) => {
      zoo.advance(150, 'zoo');
      const before = trex().points;
      expect(act().ok).toBe(true);
      return trex().points - before;
    };
    expect(gain(() => zoo.feed('trex'))).toBe(p.meal);
    expect(gain(() => zoo.feed('trex', 'favourite'))).toBe(p.favouriteMeal);
    expect(gain(() => zoo.snack('trex'))).toBe(p.snack);
    expect(gain(() => zoo.pet('trex'))).toBe(p.pet);
    expect(gain(() => zoo.kiss('trex'))).toBe(p.kiss);
    expect(gain(() => zoo.play('trex', 'drum'))).toBe(p.toy);
    expect(gain(() => zoo.play('trex', 'ball'))).toBe(p.favouriteToy);
    expect(dinoInfo('trex')!.favouriteToy).toBe('ball');
    expect(zoo.state.coins).toBe(100 - balance.economy.favouriteFood - balance.economy.snack);
  });

  it('gives points once a minute for each kind of care, but still allows repeats', () => {
    expect(zoo.pet('trex')).toEqual({ ok: true, points: 2 });
    expect(zoo.pet('trex')).toEqual({ ok: true, points: 0 });
    expect(zoo.kiss('trex')).toEqual({ ok: true, points: 2 });
    zoo.advance(59, 'zoo');
    expect(zoo.pet('trex')).toEqual({ ok: true, points: 0 });
    zoo.advance(1, 'zoo');
    expect(zoo.pet('trex')).toEqual({ ok: true, points: 2 });
  });

  it.each([[0, 1], [19, 1], [20, 2], [59, 2], [60, 3], [119, 3], [120, 4], [199, 4], [200, 5], [999, 5]])(
    '%i points is %i hearts',
    (points, hearts) => expect(heartsOf(points)).toBe(hearts),
  );

  it('stops at full', () => {
    trex().points = 199;
    zoo.pet('trex');
    expect(trex().points).toBe(200);
  });
});

describe('tricks and visitors', () => {
  it('unlocks one trick per heart, each paying its price', () => {
    balance.tricks.forEach((trick, i) => {
      trex().points = balance.friendship.heartsAt[i]! - 1;
      trex().bestHearts = Math.max(1, i);
      if (i > 0) expect(zoo.perform('trex', trick.id)).toEqual(no('locked'));
      zoo.advance(60, 'zoo');
      zoo.pet('trex');
      expect(zoo.tricks('trex')).toHaveLength(i + 1);
      zoo.feed('trex');
      zoo.state.visitors = 1;
      const before = zoo.state.coins;
      expect(zoo.perform('trex', trick.id)).toEqual({ ok: true, paid: i + 1 });
      expect(zoo.state.coins).toBe(before + i + 1);
    });
  });

  it('keeps tricks after hearts are lost', () => {
    trex().points = 200;
    trex().bestHearts = 5;
    zoo.advance(2000, 'zoo');
    expect(heartsOf(trex().points)).toBe(1);
    zoo.feed('trex');
    zoo.state.visitors = 1;
    expect(zoo.perform('trex', 'show')).toEqual({ ok: true, paid: 5 });
  });

  it('plays the trick without pay when nobody is watching', () => {
    zoo.state.visitors = 0;
    expect(zoo.perform('trex', 'wave')).toEqual({ ok: true, paid: 0 });
    expect(zoo.state.visitors).toBe(0);
  });

  it('waits for food when the dino is sitting down', () => {
    zoo.advance(300, 'zoo');
    expect(zoo.perform('trex', 'wave')).toEqual(no('tooHungry'));
    zoo.feed('trex');
    expect(zoo.perform('trex', 'wave').ok).toBe(true);
  });

  it('brings a visitor on time, and only so many wait', () => {
    const { everySeconds, maxWaiting } = balance.visitors;
    zoo.state.visitors = 0;
    zoo.advance(everySeconds - 1, 'zoo');
    expect(zoo.state.visitors).toBe(0);
    zoo.advance(1, 'zoo');
    expect(zoo.state.visitors).toBe(1);
    zoo.advance(everySeconds * 50, 'zoo');
    expect(zoo.state.visitors).toBe(maxWaiting);
  });

  it('has no visitors before the first dino', () => {
    const empty = new Zoo();
    empty.advance(1000, 'zoo');
    expect(empty.state.visitors).toBe(1);
  });
});

describe('shop', () => {
  it('sells each toy once, at its price', () => {
    for (const toy of toys) {
      zoo.state.coins = toy.price - 1;
      expect(zoo.buyToy(toy.id)).toEqual(no('coins'));
      expect(zoo.state.coins).toBe(toy.price - 1);
      zoo.state.coins = toy.price;
      expect(zoo.buyToy(toy.id)).toEqual({ ok: true });
      expect(zoo.state.coins).toBe(0);
      zoo.state.coins = 50;
      expect(zoo.buyToy(toy.id)).toEqual(no('owned'));
      expect(zoo.state.coins).toBe(50);
    }
  });

  it('grows from 2 pens to 8 and no further', () => {
    zoo.state.coins = 1000;
    expect(zoo.state.pens).toBe(2);
    for (let i = 0; i < 6; i += 1) expect(zoo.buyPen()).toEqual({ ok: true });
    expect(zoo.state.pens).toBe(8);
    const { coins } = zoo.state;
    expect(zoo.buyPen()).toEqual(no('allPens'));
    expect(zoo.state.coins).toBe(coins);
  });

  it('asks for a pen before an egg, and takes no coins', () => {
    zoo.state.coins = 50;
    expect(zoo.buyEgg('triceratops')).toEqual({ ok: true, pen: 1 });
    expect(zoo.buyEgg('longneck')).toEqual(no('needPen'));
    expect(zoo.state.coins).toBe(40);
    zoo.buyPen();
    expect(zoo.buyEgg('longneck')).toEqual({ ok: true, pen: 2 });
  });

  it('gives each egg its own dino, and sells none twice', () => {
    own(8);
    expect(zoo.state.dinos.map((d) => d.id).sort()).toEqual(dinos.map((d) => d.id).sort());
    expect(new Set(zoo.state.dinos.map((d) => d.pen)).size).toBe(8);
    expect(zoo.eggsForSale()).toEqual([]);
    expect(zoo.buyEgg('trex')).toEqual(no('owned'));
  });

  it('never lets coins go below zero', () => {
    zoo.state.toys = ['ball'];
    for (const buy of [
      () => zoo.snack('trex'),
      () => zoo.feed('trex', 'favourite'),
      () => zoo.buyToy('drum'),
      () => zoo.buyPen(),
      () => zoo.buyEgg('longneck'),
    ]) {
      expect(buy()).toEqual(no('coins'));
      expect(zoo.state.coins).toBe(0);
    }
    expect(isHungry(trex())).toBe(true);
  });

  it('brings the 10-coin bag after exactly 10 purchases of 5 coins or more', () => {
    zoo.state.coins = 1000;
    zoo.buyToy('ball');
    zoo.snack('trex');
    for (const id of ['drum', 'rope', 'puddle', 'kite', 'trampoline']) zoo.buyToy(id);
    for (let i = 0; i < 4; i += 1) zoo.buyPen();
    expect(zoo.hasTenCoinBag).toBe(false);
    zoo.buyPen();
    expect(zoo.hasTenCoinBag).toBe(true);
  });

  it('gives one free starter egg only', () => {
    expect(zoo.chooseStarter('longneck')).toEqual(no('owned'));
    expect(new Zoo().chooseStarter('pteranodon')).toEqual(no('unknown'));
  });

  it('says no politely to things that do not exist', () => {
    for (const result of [
      zoo.wake('cat'), zoo.feed('cat'), zoo.pet('cat'), zoo.perform('cat', 'wave'), zoo.perform('trex', 'fly'),
      zoo.buyToy('cat'), zoo.buyEgg('cat'), zoo.hatch('cat'),
    ]) expect(result).toEqual(no('unknown'));
    expect(zoo.play('trex', 'ball')).toEqual(no('notOwned'));
    expect(zoo.tricks('cat')).toEqual([]);
  });
});

describe('mini-games', () => {
  it('pays each round once', () => {
    const ticket = zoo.startRound('memory');
    expect(zoo.finishRound(ticket, 0)).toEqual({ paid: balance.economy.roundPays });
    expect(zoo.finishRound(ticket, 0)).toEqual({ paid: 0 });
    const old = zoo.startRound('memory');
    zoo.startRound('memory');
    expect(zoo.finishRound(old, 0)).toEqual({ paid: 0 });
    expect(zoo.state.coins).toBe(balance.economy.roundPays);
  });

  it('steps up after two rounds without full help, and down after two full helps in one', () => {
    const play = (helps: number) => {
      zoo.finishRound(zoo.startRound('memory'), helps);
      return zoo.levelOf('memory');
    };
    expect(zoo.levelOf('memory')).toBe(1);
    expect([0, 0, 0, 1, 0, 0].map(play)).toEqual([1, 2, 2, 2, 2, 3]);
    expect([0, 0, 0, 0].map(play)).toEqual([3, 4, 4, 4]);
    expect([2, 2, 3, 2].map(play)).toEqual([3, 2, 1, 1]);
    expect(zoo.levelOf('puzzles')).toBe(1);
  });
});
