import Phaser from 'phaser';
import { BigButton } from './BigButton';
import { cmToUnits } from './layout';
import { ParentQuestion } from './parentQuestion';

/** The grown-up question. A wrong answer just closes it, so it is no fun to play with. */
export class ParentGate {
  private readonly shade: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;
  private readonly keys: BigButton[];
  private readonly digits: Phaser.GameObjects.Text[];
  private readonly close: BigButton;

  constructor(
    scene: Phaser.Scene,
    onAnswer: (allowed: boolean) => void,
    readonly question = new ParentQuestion(),
  ) {
    const done = (allowed: boolean) => {
      this.destroy();
      onAnswer(allowed);
    };
    // Catches taps, so nothing behind it reacts.
    this.shade = scene.add.rectangle(0, 0, 10, 10, 0x0b3a5c, 0.88).setOrigin(0).setDepth(200).setInteractive().setData('role', 'shade');
    const style = { fontFamily: 'Andika', fontStyle: '700', color: '#0a5c9c' };
    this.label = scene.add.text(0, 0, question.text, { ...style, fontSize: 110, color: '#ffffff' }).setOrigin(0.5).setDepth(201);
    this.keys = Array.from({ length: 10 }, (_, digit) =>
      new BigButton(scene, 'key', 'other', () => {
        const answer = question.type(digit);
        this.label.setText(question.text);
        if (answer !== undefined) done(answer);
      }, `key-${digit}`).setDepth(201),
    );
    this.digits = this.keys.map((_, digit) => scene.add.text(0, 0, String(digit), { ...style, fontSize: 110 }).setOrigin(0.5).setDepth(202));
    this.close = new BigButton(scene, 'close', 'other', () => done(false)).setDepth(201);
  }

  place(width: number, height: number, displayWidth: number): void {
    this.shade.setSize(width, height);
    this.shade.input?.hitArea.setSize(width, height);
    this.label.setPosition(width / 2, height * 0.2);
    const step = cmToUnits(2.7, width, displayWidth);
    this.keys.forEach((key, digit) => {
      const x = width / 2 + ((digit % 5) - 2) * step;
      const y = height * 0.5 + Math.floor(digit / 5) * step;
      key.place(x, y, cmToUnits(2.1, width, displayWidth));
      this.digits[digit]!.setPosition(x, y).setScale(key.displayHeight / 190);
    });
    this.close.place(width - step * 0.7, step * 0.7, 0);
  }

  destroy(): void {
    [this.shade, this.label, ...this.keys, ...this.digits, this.close].forEach((o) => o.destroy());
  }
}
