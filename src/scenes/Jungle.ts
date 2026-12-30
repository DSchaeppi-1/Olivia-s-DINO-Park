import Phaser from 'phaser';

/** Things every Step 1 screen shares: the clearing behind it, and laying out again when the screen changes. */
export abstract class JungleScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;

  protected addBackdrop(): void {
    this.backdrop = this.add.image(0, 0, 'jungle');
  }

  /** Calls `layout` now and whenever the screen changes shape, until the scene stops. */
  protected keepLaidOut(layout: (width: number, height: number) => void): void {
    const run = (size: { width: number; height: number }) => {
      this.backdrop
        .setPosition(size.width / 2, size.height / 2)
        .setScale(Math.max(size.width / this.backdrop.width, size.height / this.backdrop.height));
      layout(size.width, size.height);
    };
    run(this.scale.gameSize);
    this.scale.on(Phaser.Scale.Events.RESIZE, run);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, run));
  }

  /** Lets tests see which screen is showing without any test code in the public game. */
  protected announce(name: string): void {
    document.body.dataset.scene = name;
  }
}
