import { balance, dinoInfo, gameIds, toyInfo } from './content';
import { newZoo, type ZooState } from './state';

export const SAVE_VERSION = 1;

/** Somewhere to keep text. The browser's is in browserStore.ts, tests use their own. */
export interface SaveStore {
  read(key: string): Promise<string | undefined>;
  /** Writes everything or nothing. */
  write(entries: Record<string, string>): Promise<void>;
}

export type LoadedFrom =
  | 'main'
  | 'backup'
  /** Nothing was saved yet. */
  | 'new'
  /** Both copies were damaged. They are kept aside, and a new zoo starts. */
  | 'damaged'
  /** The save can't be read or is from a newer game. Nothing is written, so it stays safe. */
  | 'locked';

type Migration = (old: Record<string, unknown>) => Record<string, unknown>;

/** migrations[1] turns a version 1 state into version 2, and so on. */
const migrations: Record<number, Migration> = {};

function checksum(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16);
}

export function pack(state: ZooState, version = SAVE_VERSION): string {
  const text = JSON.stringify(state);
  return JSON.stringify({ version, sum: checksum(text), state: text });
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isAmount = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const isCount = (x: unknown): x is number => isAmount(x) && Number.isInteger(x);

export function isZoo(x: unknown): x is ZooState {
  if (!isRecord(x)) return false;
  const { dinos, eggs, toys, games, pens } = x;
  if (![x.coins, x.visitors, x.bigPurchases, pens].every(isCount)) return false;
  if (![x.playSeconds, x.untilVisitor].every(isAmount)) return false;
  if ((pens as number) > balance.zoo.maxPens) return false;
  if (!Array.isArray(dinos) || !Array.isArray(eggs) || !Array.isArray(toys) || !isRecord(games)) return false;

  const animals: unknown[] = [...dinos, ...eggs];
  const placed = animals.every(
    (a) => isRecord(a) && typeof a.id === 'string' && !!dinoInfo(a.id) && isCount(a.pen) && a.pen < (pens as number),
  );
  if (!placed) return false;
  const list = animals as { id: string; pen: number }[];
  if (new Set(list.map((a) => a.id)).size !== list.length) return false;
  if (new Set(list.map((a) => a.pen)).size !== list.length) return false;

  return (
    dinos.every(
      (d) =>
        [d.points, d.sinceMeal].every(isAmount) &&
        isCount(d.heartsLost) &&
        isCount(d.bestHearts) &&
        d.bestHearts >= 1 &&
        typeof d.awake === 'boolean' &&
        isRecord(d.lastCare) &&
        Object.values(d.lastCare).every(isAmount),
    ) &&
    dinos.filter((d) => d.awake).length <= balance.needs.maxAwake &&
    toys.every((t) => typeof t === 'string' && !!toyInfo(t)) &&
    Object.entries(games).every(
      ([id, g]) =>
        (gameIds as string[]).includes(id) && isRecord(g) && isCount(g.level) && g.level >= 1 && isCount(g.cleanRounds),
    )
  );
}

/** The state, 'newer' if a later version of the game wrote it, or undefined if it is damaged. */
export function unpack(text: string, steps = migrations, target = SAVE_VERSION): ZooState | 'newer' | undefined {
  try {
    const saved: unknown = JSON.parse(text);
    if (!isRecord(saved) || !isCount(saved.version) || typeof saved.state !== 'string') return undefined;
    if (saved.sum !== checksum(saved.state)) return undefined;
    if (saved.version > target) return 'newer';
    let state = JSON.parse(saved.state);
    for (let v = saved.version; v < target; v += 1) state = steps[v]!(state);
    return isZoo(state) ? state : undefined;
  } catch {
    return undefined;
  }
}

/** Two copies: every save first moves the last good one to the backup. */
export class SaveFile {
  private good: string | undefined;
  private locked = true;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly store: SaveStore) {}

  async load(): Promise<{ state: ZooState; from: LoadedFrom }> {
    this.locked = true;
    let main: string | undefined;
    let backup: string | undefined;
    try {
      main = await this.store.read('main');
      backup = await this.store.read('backup');
    } catch {
      return { state: newZoo(), from: 'locked' };
    }

    for (const [from, text] of [['main', main], ['backup', backup]] as const) {
      const state = text === undefined ? undefined : unpack(text);
      if (state === 'newer') return { state: newZoo(), from: 'locked' };
      if (state) {
        this.good = text;
        this.locked = false;
        return { state, from };
      }
    }

    if (main === undefined && backup === undefined) {
      this.locked = false;
      return { state: newZoo(), from: 'new' };
    }
    try {
      await this.store.write({ damaged: JSON.stringify({ main, backup }) });
      this.locked = false;
      return { state: newZoo(), from: 'damaged' };
    } catch {
      return { state: newZoo(), from: 'locked' };
    }
  }

  /** False if it couldn't be saved. The game carries on either way. */
  save(state: ZooState): Promise<boolean> {
    // Packed now, so changes made while an earlier save is still writing don't slip in.
    const text = pack(state);
    const job = this.queue.then(async () => {
      if (this.locked) return false;
      try {
        await this.store.write(this.good === undefined ? { main: text } : { main: text, backup: this.good });
        this.good = text;
        return true;
      } catch {
        return false;
      }
    });
    this.queue = job;
    return job;
  }
}
