import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { browserStore, keepForever } from '../../src/core/browserStore';
import { SAVE_VERSION, SaveFile, isZoo, pack, unpack, type SaveStore } from '../../src/core/save';
import { newZoo, type ZooState } from '../../src/core/state';
import { Zoo } from '../../src/core/zoo';

class Memory implements SaveStore {
  data: Record<string, string> = {};
  broken = false;
  async read(key: string) {
    if (this.broken) throw new Error('broken');
    return this.data[key];
  }
  async write(entries: Record<string, string>) {
    if (this.broken) throw new Error('broken');
    Object.assign(this.data, entries);
  }
}

function played(coins = 7): ZooState {
  const zoo = new Zoo();
  zoo.chooseStarter('longneck');
  zoo.hatch('longneck');
  zoo.state.coins = 100;
  zoo.buyToy('bubbles');
  zoo.buyEgg('pteranodon');
  zoo.feed('longneck');
  zoo.play('longneck', 'bubbles');
  zoo.finishRound(zoo.startRound('memory'), 0);
  zoo.advance(42.5, 'zoo');
  zoo.state.coins = coins;
  return zoo.state;
}

async function savedTwice() {
  const store = new Memory();
  const file = new SaveFile(store);
  await file.load();
  await file.save(played(1));
  await file.save(played(2));
  return store;
}

describe('saving', () => {
  it('starts new, then comes back exactly the same, eggs included', async () => {
    const store = new Memory();
    const file = new SaveFile(store);
    expect(await file.load()).toEqual({ state: newZoo(), from: 'new' });
    expect(await file.save(played())).toBe(true);
    expect(await new SaveFile(store).load()).toEqual({ state: played(), from: 'main' });
  });

  it('nothing changes while the game is closed: no time is stored at all', async () => {
    const store = await savedTwice();
    const { state } = await new SaveFile(store).load();
    expect(state).toEqual(played(2));
    expect(store.data.main).not.toMatch(/date|time"|stamp/i);
  });

  it.each([
    ['cut short', (t: string) => t.slice(0, 80)],
    ['changed by one character', (t: string) => t.replace('\\"coins\\":2', '\\"coins\\":3')],
    ['empty', () => ''],
    ['something else', () => '[]'],
  ])('uses the backup when the save is %s', async (_name, damage) => {
    const store = await savedTwice();
    const before = store.data.main!;
    store.data.main = damage(before);
    expect(store.data.main).not.toBe(before);
    const file = new SaveFile(store);
    expect(await file.load()).toEqual({ state: played(1), from: 'backup' });
    // The next save must not push the damaged copy over the good backup.
    await file.save(played(3));
    expect(unpack(store.data.backup!)).toEqual(played(1));
    expect(unpack(store.data.main!)).toEqual(played(3));
  });

  it('starts again when both are damaged, and keeps the damaged copies', async () => {
    const store = await savedTwice();
    store.data.main = 'x';
    store.data.backup = 'y';
    const file = new SaveFile(store);
    expect(await file.load()).toEqual({ state: newZoo(), from: 'damaged' });
    expect(JSON.parse(store.data.damaged!)).toEqual({ main: 'x', backup: 'y' });
    expect(await file.save(played())).toBe(true);
  });

  it('never writes over a save it could not read', async () => {
    const store = await savedTwice();
    const kept = { ...store.data };
    store.broken = true;
    const file = new SaveFile(store);
    expect((await file.load()).from).toBe('locked');
    store.broken = false;
    expect(await file.save(newZoo())).toBe(false);
    expect(store.data).toEqual(kept);
  });

  it('never writes over damaged copies it could not keep aside', async () => {
    const store = new Memory();
    store.data.main = 'x';
    store.write = () => Promise.reject(new Error('full'));
    expect((await new SaveFile(store).load()).from).toBe('locked');
  });

  it('never writes over a save from a newer game', async () => {
    const store = new Memory();
    store.data.main = pack(played(), SAVE_VERSION + 1);
    const file = new SaveFile(store);
    expect((await file.load()).from).toBe('locked');
    expect(await file.save(newZoo())).toBe(false);
  });

  it('keeps playing when a save fails, and saves again later', async () => {
    const store = await savedTwice();
    const file = new SaveFile(store);
    await file.load();
    store.broken = true;
    expect(await file.save(played(3))).toBe(false);
    store.broken = false;
    expect(await file.save(played(4))).toBe(true);
    expect(unpack(store.data.backup!)).toEqual(played(2));
  });

  it('saves the moment it was asked, in order', async () => {
    const store = new Memory();
    const file = new SaveFile(store);
    await file.load();
    const state = played(1);
    const first = file.save(state);
    state.coins = 2;
    const second = file.save(state);
    state.coins = 99;
    await Promise.all([first, second]);
    expect(unpack(store.data.backup!)).toMatchObject({ coins: 1 });
    expect(unpack(store.data.main!)).toMatchObject({ coins: 2 });
  });

  it('brings an old save up to date, one version at a time', () => {
    const { bigPurchases: _gone, ...old } = played();
    const steps = {
      1: (s: Record<string, unknown>) => ({ ...s, bigPurchases: 3 }),
      2: (s: Record<string, unknown>) => ({ ...s, coins: (s.coins as number) + 1 }),
    };
    expect(unpack(pack(old as ZooState, 1), steps, 3)).toEqual({ ...played(8), bigPurchases: 3 });
    expect(unpack(pack(old as ZooState, 1), {}, 3)).toBeUndefined();
  });

  it.each<[string, (s: any) => void]>([
    ['negative coins', (s) => (s.coins = -1)],
    ['half a coin', (s) => (s.coins = 1.5)],
    ['no playing time', (s) => delete s.playSeconds],
    ['nine pens', (s) => (s.pens = 9)],
    ['no dino list', (s) => delete s.dinos],
    ['an unknown dino', (s) => (s.dinos[0].id = 'cat')],
    ['a dino in a missing pen', (s) => (s.dinos[0].pen = 5)],
    ['the same dino twice', (s) => (s.eggs[0].id = 'longneck')],
    ['two in one pen', (s) => (s.eggs[0].pen = 0)],
    ['impossible friendship', (s) => (s.dinos[0].points = null)],
    ['an unknown toy', (s) => s.toys.push('car')],
    ['an unknown mini-game', (s) => (s.games.chess = { level: 1, cleanRounds: 0 })],
  ])('spots a save with %s', (_name, spoil) => {
    const state = structuredClone(played());
    expect(isZoo(state)).toBe(true);
    spoil(state);
    expect(isZoo(state)).toBe(false);
  });

  it('is not fooled by things that are not a zoo', () => {
    for (const x of [null, 3, [], 'zoo']) expect(isZoo(x)).toBe(false);
  });
});

describe('the browser store', () => {
  it('keeps the save between visits', async () => {
    const factory = new IDBFactory();
    const file = new SaveFile(browserStore(factory));
    expect((await file.load()).from).toBe('new');
    await file.save(played(1));
    await file.save(played(2));
    expect(await new SaveFile(browserStore(factory)).load()).toEqual({ state: played(2), from: 'main' });
  });

  it('reports a store that cannot open', async () => {
    const factory = {
      open: () => {
        const request: any = { error: new Error('blocked') };
        queueMicrotask(() => request.onerror());
        return request;
      },
    } as unknown as IDBFactory;
    await expect(browserStore(factory).read('main')).rejects.toThrow('blocked');
  });

  it('writes both copies or neither', async () => {
    const store = browserStore(new IDBFactory());
    await store.write({ main: 'a' });
    const bad = { main: 'b', backup: (() => 1) as unknown as string };
    await expect(store.write(bad)).rejects.toThrow();
    expect(await store.read('main')).toBe('a');
  });
});

it('asks the tablet to keep the save, and copes when it says no', async () => {
  const yes = async () => true;
  const never = async () => false;
  expect(await keepForever({ persisted: yes })).toBe(true);
  expect(await keepForever({ persisted: never, persist: yes })).toBe(true);
  expect(await keepForever({ persisted: never, persist: never })).toBe(false);
  expect(await keepForever({})).toBe(false);
  expect(await keepForever({ persist: () => Promise.reject(new Error('no')) })).toBe(false);
});
