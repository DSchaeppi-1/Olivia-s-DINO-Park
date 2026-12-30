import { balance, type GameId } from './content';
import type { GameLevel } from './state';

const { cleanRoundsToStepUp, fullHelpsToStepDown, levels } = balance.difficulty;

export const firstLevel = (): GameLevel => ({ level: 1, cleanRounds: 0 });

/** The level for the next round, from how often the game had to show the full answer in this one. */
export function afterRound(game: GameId, now: GameLevel, fullHelps: number): GameLevel {
  if (fullHelps >= fullHelpsToStepDown) return { level: Math.max(1, now.level - 1), cleanRounds: 0 };
  if (fullHelps > 0) return { level: now.level, cleanRounds: 0 };
  const cleanRounds = now.cleanRounds + 1;
  if (cleanRounds < cleanRoundsToStepUp) return { level: now.level, cleanRounds };
  return { level: Math.min(levels[game], now.level + 1), cleanRounds: 0 };
}
