import { balance, type GameId } from './content';

export type Care = 'snack' | 'pet' | 'kiss' | 'toy';

export interface Dino {
  id: string;
  pen: number;
  /** Friendship points. Hearts are worked out from these. */
  points: number;
  /** Most hearts ever reached. Tricks unlock from this, so they are never taken back. */
  bestHearts: number;
  /** Seconds of play since the last meal. */
  sinceMeal: number;
  /** Hearts already lost since the last meal. */
  heartsLost: number;
  awake: boolean;
  /** Play time when each kind of care last gave points. */
  lastCare: Partial<Record<Care, number>>;
}

export interface Egg {
  id: string;
  pen: number;
}

export interface GameLevel {
  level: number;
  cleanRounds: number;
}

export interface ZooState {
  playSeconds: number;
  coins: number;
  pens: number;
  toys: string[];
  dinos: Dino[];
  eggs: Egg[];
  visitors: number;
  untilVisitor: number;
  /** Purchases big enough to count towards the 10-coin bag. */
  bigPurchases: number;
  games: Partial<Record<GameId, GameLevel>>;
}

export const newZoo = (): ZooState => ({
  playSeconds: 0,
  coins: balance.economy.startCoins,
  pens: balance.zoo.startPens,
  toys: [],
  dinos: [],
  eggs: [],
  // Someone is already waiting, so her very first trick earns a coin.
  visitors: 1,
  untilVisitor: balance.visitors.everySeconds,
  bigPurchases: 0,
  games: {},
});
