import balance from '../content/balance.json';
import dinos from '../content/dinos.json';
import toys from '../content/toys.json';

export type Balance = typeof balance;
export type GameId = keyof Balance['difficulty']['levels'];

export { balance, dinos, toys };

export const dinoInfo = (id: string) => dinos.find((d) => d.id === id);
export const toyInfo = (id: string) => toys.find((t) => t.id === id);
export const gameIds = Object.keys(balance.difficulty.levels) as GameId[];
