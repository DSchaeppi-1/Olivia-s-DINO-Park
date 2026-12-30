import { balance, dinoInfo, dinos as allDinos, toyInfo, type GameId } from './content';
import { afterRound, firstLevel } from './difficulty';
import { addPoints, care, heartsOf } from './friendship';
import { advanceNeeds, eat, isHungry, moodOf, wake } from './needs';
import { newZoo, type Care, type Dino, type ZooState } from './state';

export type No =
  | 'unknown'
  | 'napping'
  | 'notHungry'
  | 'coins'
  | 'owned'
  | 'notOwned'
  | 'needPen'
  | 'allPens'
  | 'locked'
  | 'tooHungry';

export type Result<T = object> = ({ ok: true } & T) | { ok: false; why: No };

const no = (why: No): { ok: false; why: No } => ({ ok: false, why });
const { points } = balance.friendship;
const { economy } = balance;

/** Every rule of the zoo. No graphics: scenes call these methods and draw `state`. */
export class Zoo {
  private round = 0;
  private openRound: { id: number; game: GameId } | undefined;

  constructor(readonly state: ZooState = newZoo()) {}

  /** Plug this into PlayClock. */
  advance(seconds: number, mode: 'zoo' | 'game'): void {
    const s = this.state;
    s.playSeconds += seconds;
    for (const dino of s.dinos) advanceNeeds(dino, seconds, mode);

    if (s.dinos.length === 0) return;
    s.untilVisitor -= seconds;
    while (s.untilVisitor <= 0) {
      s.untilVisitor += balance.visitors.everySeconds;
      s.visitors = Math.min(balance.visitors.maxWaiting, s.visitors + 1);
    }
  }

  dino(id: string): Dino | undefined {
    return this.state.dinos.find((d) => d.id === id);
  }

  // Caring

  wake(id: string): Result {
    const dino = this.dino(id);
    if (!dino) return no('unknown');
    wake(this.state.dinos, dino);
    return { ok: true };
  }

  /** Leaves are free, so a dino can always be fed. Its favourite food costs a little and gives more. */
  feed(id: string, food: 'leaves' | 'favourite' = 'leaves'): Result<{ points: number }> {
    const dino = this.dino(id);
    if (!dino) return no('unknown');
    if (!dino.awake) return no('napping');
    if (!isHungry(dino)) return no('notHungry');
    if (food === 'favourite' && !this.pay(economy.favouriteFood)) return no('coins');
    const earned = food === 'favourite' ? points.favouriteMeal : points.meal;
    eat(dino);
    addPoints(dino, earned);
    return { ok: true, points: earned };
  }

  snack(id: string): Result<{ points: number }> {
    return this.careFor(id, 'snack', points.snack, economy.snack);
  }

  pet(id: string): Result<{ points: number }> {
    return this.careFor(id, 'pet', points.pet);
  }

  kiss(id: string): Result<{ points: number }> {
    return this.careFor(id, 'kiss', points.kiss);
  }

  play(id: string, toy: string): Result<{ points: number }> {
    if (!this.state.toys.includes(toy)) return no('notOwned');
    const favourite = dinoInfo(id)?.favouriteToy === toy;
    return this.careFor(id, 'toy', favourite ? points.favouriteToy : points.toy);
  }

  private careFor(id: string, kind: Care, amount: number, price = 0): Result<{ points: number }> {
    const dino = this.dino(id);
    if (!dino) return no('unknown');
    if (!dino.awake) return no('napping');
    if (!this.pay(price)) return no('coins');
    return { ok: true, points: care(dino, kind, amount, this.state.playSeconds) };
  }

  // Tricks and visitors

  tricks(id: string): string[] {
    const best = this.dino(id)?.bestHearts ?? 0;
    return balance.tricks.filter((t) => t.hearts <= best).map((t) => t.id);
  }

  /** A trick always plays. It earns coins when a visitor is there to watch. */
  perform(id: string, trick: string): Result<{ paid: number }> {
    const dino = this.dino(id);
    const info = balance.tricks.find((t) => t.id === trick);
    if (!dino || !info) return no('unknown');
    if (!dino.awake) return no('napping');
    if (info.hearts > dino.bestHearts) return no('locked');
    if (moodOf(dino) === 'sitting') return no('tooHungry');
    if (this.state.visitors === 0) return { ok: true, paid: 0 };
    this.state.visitors -= 1;
    this.state.coins += info.pays;
    return { ok: true, paid: info.pays };
  }

  // Shop

  private pay(price: number): boolean {
    if (this.state.coins < price) return false;
    this.state.coins -= price;
    return true;
  }

  private buy(price: number): boolean {
    if (!this.pay(price)) return false;
    if (price >= economy.tenCoinBag.ofAtLeast) this.state.bigPurchases += 1;
    return true;
  }

  get hasTenCoinBag(): boolean {
    return this.state.bigPurchases >= economy.tenCoinBag.purchases;
  }

  buyToy(id: string): Result {
    const toy = toyInfo(id);
    if (!toy) return no('unknown');
    if (this.state.toys.includes(id)) return no('owned');
    if (!this.buy(toy.price)) return no('coins');
    this.state.toys.push(id);
    return { ok: true };
  }

  buyPen(): Result {
    if (this.state.pens >= balance.zoo.maxPens) return no('allPens');
    if (!this.buy(economy.pen)) return no('coins');
    this.state.pens += 1;
    return { ok: true };
  }

  /** Dinos she doesn't have yet, as an egg or hatched. */
  eggsForSale(): string[] {
    return allDinos.filter((d) => !this.has(d.id)).map((d) => d.id);
  }

  buyEgg(id: string): Result<{ pen: number }> {
    if (!dinoInfo(id)) return no('unknown');
    if (this.has(id)) return no('owned');
    const pen = this.freePen();
    if (pen === undefined) return no('needPen');
    if (!this.buy(economy.egg)) return no('coins');
    this.state.eggs.push({ id, pen });
    return { ok: true, pen };
  }

  // Eggs

  /** The free first egg, one of three. */
  chooseStarter(id: string): Result<{ pen: number }> {
    if (!dinoInfo(id)?.starter) return no('unknown');
    if (this.state.dinos.length + this.state.eggs.length > 0) return no('owned');
    this.state.eggs.push({ id, pen: 0 });
    return { ok: true, pen: 0 };
  }

  /** A new dino hatches awake and hungry, so there is something to do for it straight away. */
  hatch(id: string): Result {
    const index = this.state.eggs.findIndex((e) => e.id === id);
    const egg = this.state.eggs[index];
    if (!egg) return no('unknown');
    this.state.eggs.splice(index, 1);
    const dino: Dino = {
      id,
      pen: egg.pen,
      points: 0,
      bestHearts: heartsOf(0),
      sinceMeal: balance.needs.leafSeconds,
      heartsLost: 0,
      awake: false,
      lastCare: {},
    };
    this.state.dinos.push(dino);
    wake(this.state.dinos, dino);
    return { ok: true };
  }

  private has(id: string): boolean {
    return [...this.state.dinos, ...this.state.eggs].some((x) => x.id === id);
  }

  private freePen(): number | undefined {
    const used = new Set([...this.state.dinos, ...this.state.eggs].map((x) => x.pen));
    return Array.from({ length: this.state.pens }, (_, pen) => pen).find((pen) => !used.has(pen));
  }

  // Mini-games

  levelOf(game: GameId): number {
    return this.state.games[game]?.level ?? 1;
  }

  /** Returns a ticket for the round. Only the newest ticket pays, and only once. */
  startRound(game: GameId): number {
    this.round += 1;
    this.openRound = { id: this.round, game };
    return this.round;
  }

  finishRound(ticket: number, fullHelps: number): { paid: number } {
    if (this.openRound?.id !== ticket) return { paid: 0 };
    const { game } = this.openRound;
    this.openRound = undefined;
    this.state.games[game] = afterRound(game, this.state.games[game] ?? firstLevel(), fullHelps);
    this.state.coins += economy.roundPays;
    return { paid: economy.roundPays };
  }
}
