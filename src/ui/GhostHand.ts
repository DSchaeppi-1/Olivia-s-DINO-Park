import Phaser from 'phaser';

type Spot = Phaser.GameObjects.Image;

/** Shows the exact move to make: a press, or a drag from one thing to another. */
export class GhostHand {
  private readonly hand: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene) {
    this.hand = scene.add.image(0, 0, 'hand').setName('hand').setOrigin(0.4, 0.05).setDepth(100).setVisible(false);
  }

  get visible(): boolean {
    return this.hand.visible;
  }

  press(target: Spot): void {
    const size = target.displayHeight;
    const { x, y } = target.getCenter();
    this.show(x + target.displayWidth * 0.55, y + size * 0.42, size);
    this.scene.tweens.add({
      targets: this.hand,
      x: x + target.displayWidth * 0.08,
      y: y + size * 0.06,
      duration: 650,
      hold: 160,
      repeatDelay: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  drag(from: Spot, to: Spot): void {
    const start = from.getCenter();
    const end = to.getCenter();
    this.show(start.x, start.y, from.displayHeight);
    this.scene.tweens.add({
      targets: this.hand,
      x: end.x,
      y: end.y,
      delay: 350,
      duration: 1300,
      hold: 350,
      repeat: -1,
      repeatDelay: 400,
      ease: 'Sine.easeInOut',
    });
  }

  hide(): void {
    this.scene.tweens.killTweensOf(this.hand);
    this.hand.setVisible(false);
  }

  private show(x: number, y: number, size: number): void {
    this.scene.tweens.killTweensOf(this.hand);
    const scale = Phaser.Math.Clamp((size * 0.7) / this.hand.height, 0.7, 1.3);
    this.hand.setPosition(x, y).setScale(scale).setVisible(true);
  }
}
