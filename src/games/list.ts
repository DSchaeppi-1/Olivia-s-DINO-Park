import type { GameId } from '../core/content';

/** Every mini-game she can open. The shared tests run against each one, at every level. */
export const miniGames: { id: GameId; scene: string }[] = [{ id: 'practice', scene: 'Practice' }];
