import Phaser from 'phaser';
import { BigButton } from '../ui/BigButton';
import { MAIN_TARGET_CM, touchSize } from '../ui/layout';
import { JungleScene } from './Jungle';

/** A cheerful scale with no wrong notes, in cents above the recorded chime. */
const NOTES = [0, 200, 400, 700, 900, 1200, 900, 700, 400, 200];
const IDLE_BEFORE_HAND_MS = 7000;

export class Play extends JungleScene {
  private egg!: Phaser.GameObjects.Image;
  private hand!: Phaser.GameObjects.Image;
  private stars!: Phaser.GameObjects.Group;
  private eggScale = 1;
  private note = 0;
  private idle?: Phaser.Time.TimerEvent;

  constructor() {
    super('Play');
  }

  create(): void {
    this.note = 0;
    this.addBackdrop();
    this.egg = this.add.image(0, 0, 'egg').setOrigin(0.5, 0.96).setInteractive();
    const nest = this.add.image(0, 0, 'nest').setOrigin(0.5, 0.62);
    this.hand = this.add.image(0, 0, 'hand').setOrigin(0.4, 0.05);

    const practice = new BigButton(this, 'practice', 'other').onLift(() => this.scene.start('Practice'));

    this.stars = this.add.group();

    this.keepLaidOut((width, height) => {
      this.tweens.killAll();
      this.stars.clear(true, true);
      const eggHeight = touchSize(height * 0.52, MAIN_TARGET_CM, width, this.scale.displaySize.width);
      this.eggScale = eggHeight / this.egg.height;
      this.egg.setPosition(width / 2, height * 0.77).setScale(this.eggScale).setAngle(0);
      nest.setPosition(width / 2, height * 0.77).setScale((this.eggScale * this.egg.width * 1.9) / nest.width);
      this.hand.setScale(eggHeight / 640);
      practice.place(width - height * 0.17, height * 0.8, height * 0.22);
      this.breathe();
      this.showHand();
    });

    this.egg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.tapEgg());
    this.announce('play');
  }

  private tapEgg(): void {
    this.sound.play('chime', { detune: NOTES[this.note++ % NOTES.length]! });
    this.hideHand();

    this.tweens.killTweensOf(this.egg);
    this.egg.setAngle(0).setScale(this.eggScale);
    this.tweens.chain({
      targets: this.egg,
      tweens: [
        { angle: -11, scaleY: this.eggScale * 0.95, duration: 90 },
        { angle: 10, duration: 130 },
        { angle: -7, scaleY: this.eggScale * 1.03, duration: 120 },
        { angle: 4, duration: 110 },
        { angle: 0, scaleY: this.eggScale, duration: 140 },
      ],
      onComplete: () => this.breathe(),
    });
    this.sparkle();
  }

  private breathe(): void {
    this.tweens.add({
      targets: this.egg,
      scaleY: this.eggScale * 1.025,
      scaleX: this.eggScale * 0.985,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private sparkle(): void {
    const centreY = this.egg.y - this.egg.displayHeight * 0.55;
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Phaser.Math.TAU + Math.random() * 0.5;
      const reach = this.egg.displayHeight * Phaser.Math.FloatBetween(0.55, 0.8);
      const star = this.add.image(this.egg.x, centreY, 'star').setScale(0.3);
      this.stars.add(star);
      this.tweens.add({
        targets: star,
        x: this.egg.x + Math.cos(angle) * reach,
        y: centreY + Math.sin(angle) * reach,
        scale: Phaser.Math.FloatBetween(0.8, 1.5),
        alpha: { from: 1, to: 0 },
        duration: 750,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private showHand(): void {
    const fromX = this.egg.x + this.egg.displayWidth * 0.62;
    const fromY = this.egg.y - this.egg.displayHeight * 0.25;
    this.tweens.killTweensOf(this.hand);
    this.hand.setVisible(true).setAlpha(1).setPosition(fromX, fromY);
    this.tweens.add({
      targets: this.hand,
      x: this.egg.x + this.egg.displayWidth * 0.16,
      y: this.egg.y - this.egg.displayHeight * 0.45,
      duration: 700,
      hold: 160,
      repeatDelay: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** The hand gets out of the way while she plays, and comes back if she stops. */
  private hideHand(): void {
    this.tweens.killTweensOf(this.hand);
    this.hand.setVisible(false);
    this.idle?.remove();
    this.idle = this.time.delayedCall(IDLE_BEFORE_HAND_MS, () => this.showHand());
  }
}
