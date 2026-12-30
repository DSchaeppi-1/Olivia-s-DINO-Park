import Phaser from 'phaser';
import words from '../content/words.json';
import type { Narrator } from './Narrator';

export type Word = keyof typeof words;
export const LETTER_COLOURS = ['#ff4f6d', '#ff9f1c', '#e0a800', '#38b000', '#00a6fb', '#8e44ec', '#ff5fb7'];

/** Big letters that jump one at a time, each exactly when its sound plays. Everything else holds still. */
export class WordBuilder {
  private readonly parts: Phaser.GameObjects.Text[];
  private base = { y: 0, scale: 1 };
  private lit: number | undefined;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly word: Word,
  ) {
    this.parts = words[word].parts.map((part, i) =>
      scene.add
        .text(0, 0, part, {
          fontFamily: 'Andika',
          fontStyle: '700',
          fontSize: 300,
          color: LETTER_COLOURS[i % LETTER_COLOURS.length]!,
          stroke: '#ffffff',
          strokeThickness: 34,
        })
        .setPadding(10)
        .setOrigin(0.5)
        .setDepth(50)
        .setShadow(0, 10, '#1d5c2e', 6, true, false),
    );
  }

  /** The letter sounding right now. */
  get current(): number | undefined {
    return this.lit;
  }

  place(x: number, y: number, maxWidth: number): void {
    // Letters carry a thick white edge, which may overlap its neighbour.
    const widths = this.parts.map((p) => p.width - 44);
    const total = widths.reduce((a, b) => a + b, 0);
    const scale = Math.min(1, maxWidth / total);
    this.base = { y, scale };
    let left = x - (total * scale) / 2;
    this.parts.forEach((part, i) => {
      this.scene.tweens.killTweensOf(part);
      part.setPosition(left + (widths[i]! * scale) / 2, y).setScale(scale);
      left += widths[i]! * scale;
    });
  }

  /** Sounds it out part by part, then says the whole word. */
  play(narrator: Narrator, onDone?: () => void): void {
    const { sounds } = words[this.word];
    narrator.say([...sounds, this.word], {
      gapMs: 260,
      onPart: (i) => {
        this.lit = i < sounds.length ? i : undefined;
        if (i < sounds.length) this.jump(this.parts[i]!);
        else this.parts.forEach((part) => this.jump(part));
      },
      onDone,
    });
  }

  destroy(): void {
    this.parts.forEach((part) => part.destroy());
  }

  private jump(part: Phaser.GameObjects.Text): void {
    const { y, scale } = this.base;
    this.scene.tweens.killTweensOf(part);
    part.setY(y).setScale(scale);
    this.scene.tweens.add({ targets: part, y: y - 70 * scale, scale: scale * 1.22, duration: 190, yoyo: true, ease: 'Quad.easeOut' });
  }
}
