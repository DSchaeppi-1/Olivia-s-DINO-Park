import Phaser from 'phaser';
import { PlayClock } from './core/clock';
import { Zoo } from './core/zoo';
import { Narrator } from './ui/Narrator';
import { phaserVoice } from './ui/speech';

/** Not saved yet: the practice game's coins vanish on closing. Step 5 loads the real zoo here. */
export const zoo = new Zoo();
export const clock = new PlayClock(
  () => performance.now(),
  (seconds, mode) => zoo.advance(seconds, mode),
);
export let narrator: Narrator;

export function startServices(game: Phaser.Game): void {
  narrator = new Narrator(phaserVoice(game));
  game.events.on(Phaser.Core.Events.STEP, (_time: number, delta: number) => {
    clock.tick();
    narrator.tick(delta);
  });
}
