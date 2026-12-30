import { balance } from './content';
import { loseHeart } from './friendship';
import type { Dino } from './state';

const { leafSeconds, sitsDownAfterSeconds, heartLostEverySeconds, maxAwake } = balance.needs;

export type Mood = 'full' | 'hungry' | 'sitting' | 'napping';

/** How full the leaf over the dino is, 0 to 1. She can feed it at 1. */
export const leafOf = (dino: Dino): number => Math.min(1, dino.sinceMeal / leafSeconds);

export const isHungry = (dino: Dino): boolean => dino.sinceMeal >= leafSeconds;

export function moodOf(dino: Dino): Mood {
  if (!dino.awake) return 'napping';
  if (dino.sinceMeal >= leafSeconds + sitsDownAfterSeconds) return 'sitting';
  return isHungry(dino) ? 'hungry' : 'full';
}

/** Napping dinos are paused. In a mini-game the leaf fills, but hunger never goes further. */
export function advanceNeeds(dino: Dino, seconds: number, mode: 'zoo' | 'game'): void {
  if (!dino.awake) return;
  if (mode === 'game') {
    dino.sinceMeal = Math.max(dino.sinceMeal, Math.min(leafSeconds, dino.sinceMeal + seconds));
    return;
  }
  dino.sinceMeal += seconds;
  const ignored = dino.sinceMeal - leafSeconds - sitsDownAfterSeconds;
  const due = Math.max(0, Math.floor(ignored / heartLostEverySeconds));
  while (dino.heartsLost < due) {
    dino.heartsLost += 1;
    loseHeart(dino);
  }
}

export function eat(dino: Dino): void {
  dino.sinceMeal = 0;
  dino.heartsLost = 0;
}

/** Wakes a dino. If too many would be awake, the one that needs her least takes a nap. */
export function wake(dinos: Dino[], dino: Dino): void {
  if (dino.awake) return;
  const awake = dinos.filter((d) => d.awake);
  if (awake.length >= maxAwake) {
    awake.reduce((least, d) => (d.sinceMeal < least.sinceMeal ? d : least)).awake = false;
  }
  dino.awake = true;
}
