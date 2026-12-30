import { balance } from './content';
import type { Care, Dino } from './state';

const { heartsAt, fullPointsEverySeconds } = balance.friendship;
const maxPoints = heartsAt[heartsAt.length - 1]!;

/** 1 to 5. */
export const heartsOf = (points: number): number => Math.max(1, heartsAt.filter((at) => points >= at).length);

export function addPoints(dino: Dino, points: number): void {
  dino.points = Math.min(maxPoints, dino.points + points);
  dino.bestHearts = Math.max(dino.bestHearts, heartsOf(dino.points));
}

/** Falls to the start of the heart below. The first heart is never lost. */
export function loseHeart(dino: Dino): void {
  const hearts = heartsOf(dino.points);
  if (hearts > 1) dino.points = heartsAt[hearts - 2]!;
}

/** Points count once a minute for each kind of care. Returns what was added. */
export function care(dino: Dino, kind: Care, points: number, playSeconds: number): number {
  const last = dino.lastCare[kind];
  if (last !== undefined && playSeconds - last < fullPointsEverySeconds) return 0;
  dino.lastCare[kind] = playSeconds;
  addPoints(dino, points);
  return points;
}
