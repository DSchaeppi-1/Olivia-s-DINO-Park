import Phaser from 'phaser';
import lines from '../content/lines.json';
import type { Voice } from './Narrator';

const HUM_MS = 250;
const text: Record<string, string> = lines;

/** What a line says. Letter sounds and words stand for themselves. */
export const textOf = (line: string): string => text[line] ?? line;

export const hasRecording = (game: Phaser.Game, line: string): boolean => game.cache.audio.exists(`voice-${line}`);

/** Plays the recording of a line. Until the voices are made in Step 2, it hums once per word instead. */
export function phaserVoice(game: Phaser.Game): Voice {
  return {
    start(line) {
      if (hasRecording(game, line)) {
        const sound = game.sound.add(`voice-${line}`);
        sound.play();
        return { ms: sound.duration * 1000, stop: () => sound.destroy() };
      }
      const words = textOf(line).split(' ').length;
      const hums = Array.from({ length: words }, (_, i) => {
        const sound = game.sound.add('hum');
        sound.play({ delay: (i * HUM_MS) / 1000, detune: i === words - 1 ? -200 : (i % 3) * 150, volume: 0.6 });
        return sound;
      });
      return { ms: words * HUM_MS + 100, stop: () => hums.forEach((s) => s.destroy()) };
    },
  };
}
