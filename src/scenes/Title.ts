import Phaser from 'phaser';
import { MAIN_TARGET_CM, touchSize } from '../ui/layout';
import { JungleScene } from './Jungle';

const LINES = ["OLIVIA'S", 'DINO PARK'];
const COLOURS = ['#ff4f6d', '#ff9f1c', '#ffd60a', '#38b000', '#00a6fb', '#8e44ec', '#ff5fb7'];

export class Title extends JungleScene {
  constructor() {
    super('Title');
  }

  create(): void {
    this.addBackdrop();

    const letters: Phaser.GameObjects.Text[][] = LINES.map((line) =>
      [...line].map((letter, i) =>
        this.add
          .text(0, 0, letter, {
            fontFamily: 'Fredoka',
            fontStyle: '700',
            fontSize: 210,
            color: COLOURS[i % COLOURS.length]!,
            stroke: '#ffffff',
            strokeThickness: 26,
          })
          .setPadding(8)
          .setShadow(0, 10, '#1d5c2e', 6, true, false)
          .setOrigin(0.5),
      ),
    );

    const button = this.add.image(0, 0, 'play').setInteractive();
    const hand = this.add.image(0, 0, 'hand').setOrigin(0.4, 0.05);

    this.keepLaidOut((width, height) => {
      this.tweens.killAll();
      letters.forEach((row, r) => this.layLetters(row, width, height * (0.2 + r * 0.2)));

      const size = touchSize(height * 0.3, MAIN_TARGET_CM, width, this.scale.displaySize.width);
      const y = height * 0.73;
      button.setPosition(width / 2, y).setDisplaySize(size, size);
      this.tweens.add({
        targets: button,
        scale: button.scale * 1.07,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // The hand presses the button, over and over: showing works where telling doesn't.
      hand.setPosition(width / 2 + size * 0.36, y + size * 0.32).setScale(size / 420);
      this.tweens.add({
        targets: hand,
        x: width / 2 + size * 0.12,
        y: y + size * 0.1,
        duration: 650,
        hold: 160,
        repeatDelay: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // A tap anywhere starts the game. It also gives the browser the touch it needs before it allows sound.
    this.input.once(Phaser.Input.Events.POINTER_UP, () => {
      this.sound.play('chime');
      this.scene.start('Play');
    });

    this.announce('title');
  }

  private layLetters(row: Phaser.GameObjects.Text[], width: number, y: number): void {
    const widths = row.map((t) => (t.text === ' ' ? 90 : t.width - 44));
    const total = widths.reduce((a, b) => a + b, 0);
    const scale = Math.min(1, (width * 0.86) / total);
    let x = width / 2 - (total * scale) / 2;
    row.forEach((text, i) => {
      const w = widths[i]! * scale;
      text.setPosition(x + w / 2, y).setScale(scale);
      x += w;
      this.tweens.add({
        targets: text,
        y: y - 22,
        duration: 520,
        delay: i * 110,
        yoyo: true,
        repeat: -1,
        repeatDelay: 1500,
        ease: 'Sine.easeInOut',
      });
    });
  }
}
