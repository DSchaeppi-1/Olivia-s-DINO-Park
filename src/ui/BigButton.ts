import Phaser from 'phaser';
import { MIN_TARGET_CM, cmToUnits, touchSize } from './layout';

/** right and wrong mark answers, so the shared tests can play every mini-game. */
export type Role = 'right' | 'wrong' | 'home' | 'other';

/** Invisible extra room around every button, for fingers that just miss. */
const MARGIN_CM = 0.3;

/** A picture she can tap. It answers the moment it is touched, and is never smaller than 2 cm. */
export class BigButton extends Phaser.GameObjects.Image {
  private rest = 1;
  private pressedBy: number | undefined;

  constructor(scene: Phaser.Scene, texture: string, role: Role, onTap: () => void = () => undefined, name = texture) {
    super(scene, 0, 0, texture);
    scene.add.existing(this);
    this.setName(name).setData('role', role).setInteractive();
    this.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
      this.squash();
      onTap();
    });
  }

  /** For leaving a screen: only a touch that both starts and ends here counts, so a stray hand doesn't. */
  onLift(leave: () => void): this {
    this.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, (p: Phaser.Input.Pointer) => (this.pressedBy = p.id));
    this.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => (this.pressedBy = undefined));
    this.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, (p: Phaser.Input.Pointer) => p.id === this.pressedBy && leave());
    return this;
  }

  /** `height` is as designed. It grows if that is too small for a child on this screen. */
  place(x: number, y: number, height: number, minCm = MIN_TARGET_CM): this {
    const { width: gameWidth } = this.scene.scale.gameSize;
    const displayWidth = this.scene.scale.displaySize.width;
    const narrow = Math.min(this.width, this.height);
    this.rest = touchSize((height * narrow) / this.height, minCm, gameWidth, displayWidth) / narrow;
    this.scene.tweens.killTweensOf(this);
    this.setPosition(x, y).setScale(this.rest).setAngle(0);
    const margin = cmToUnits(MARGIN_CM, gameWidth, displayWidth) / this.rest;
    this.input!.hitArea = new Phaser.Geom.Rectangle(
      -margin,
      -margin,
      this.width + margin * 2,
      this.height + margin * 2,
    );
    return this;
  }

  wiggle(): void {
    this.settle();
    this.scene.tweens.add({ targets: this, angle: { from: -7, to: 7 }, duration: 130, yoyo: true, repeat: 4, onComplete: () => this.setAngle(0) });
  }

  private squash(): void {
    this.settle();
    this.scene.tweens.add({ targets: this, scaleX: this.rest * 1.08, scaleY: this.rest * 0.9, duration: 80, yoyo: true });
  }

  /** Back to its normal shape, so interrupted movements never add up. */
  private settle(): void {
    this.scene.tweens.killTweensOf(this);
    this.setScale(this.rest).setAngle(0);
  }
}
