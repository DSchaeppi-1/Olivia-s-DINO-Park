import Phaser from 'phaser';
import { BigButton } from './BigButton';
import { CoinCount } from './coinCount';
import type { Narrator } from './Narrator';

/** She pays by tapping coins into the box while the narrator counts. The price is a row of empty coins that fill up. */
export class CoinSlot {
  private readonly count: CoinCount;
  private readonly box: Phaser.GameObjects.Image;
  private readonly holes: Phaser.GameObjects.Image[];
  private readonly coin: BigButton;

  constructor(
    private readonly scene: Phaser.Scene,
    price: number,
    private readonly narrator: Narrator,
    /** Take the coins from the zoo here, not before. */
    private readonly onPaid: () => void,
  ) {
    this.count = new CoinCount(price);
    this.box = scene.add.image(0, 0, 'slot');
    this.holes = Array.from({ length: price }, () => scene.add.image(0, 0, 'coin').setTintMode(Phaser.TintModes.FILL).setTint(0xffffff).setAlpha(0.55));
    this.coin = new BigButton(scene, 'coin', 'right', () => this.drop());
    narrator.say('pay');
  }

  get filled(): number {
    return this.count.count;
  }

  place(width: number, height: number): void {
    this.box.setPosition(width * 0.62, height * 0.6).setScale((height * 0.46) / this.box.height);
    const size = Math.min(width * 0.075, 130);
    this.holes.forEach((hole, i) =>
      hole.setPosition(width / 2 + (i - (this.holes.length - 1) / 2) * size * 1.1, height * 0.2).setDisplaySize(size, size),
    );
    this.coin.place(width * 0.3, height * 0.62, height * 0.28, 3);
  }

  destroy(): void {
    this.box.destroy();
    this.holes.forEach((hole) => hole.destroy());
    this.coin.destroy();
  }

  private drop(): void {
    const number = this.count.add();
    if (number === undefined) return;
    this.holes[number - 1]!.clearTint().setTintMode(Phaser.TintModes.MULTIPLY).setAlpha(1);
    const flying = this.scene.add.image(this.coin.x, this.coin.y, 'coin').setScale(this.coin.scale * 0.7);
    this.scene.tweens.add({
      targets: flying,
      x: this.box.x,
      y: this.box.y - this.box.displayHeight * 0.32,
      scale: this.coin.scale * 0.3,
      duration: 260,
      onComplete: () => flying.destroy(),
    });
    const paid = this.count.paid;
    this.narrator.say(String(number), { onDone: () => paid && this.onPaid() });
  }
}
