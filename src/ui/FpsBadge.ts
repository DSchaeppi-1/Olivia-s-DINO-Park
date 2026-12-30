import Phaser from 'phaser';
import { offlineState } from '../offline';
import { cmToUnits, MIN_TARGET_CM } from './layout';
import { SecretTaps } from './SecretTaps';

/**
 * Hidden speed display for the grown-up: tap the top-left corner 5 times.
 * It runs as its own scene, so it stays on top of every other one.
 */
export class FpsBadge extends Phaser.Scene {
  private label!: Phaser.GameObjects.Text;
  private readonly taps = new SecretTaps(5, 3000);
  private frames: number[] = [];

  constructor() {
    super('FpsBadge');
  }

  create(): void {
    this.label = this.add
      .text(16, 16, '', { fontFamily: 'monospace', fontSize: 34, color: '#ffffff', backgroundColor: '#000000b0' })
      .setPadding(14, 10)
      .setVisible(false);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const corner = cmToUnits(MIN_TARGET_CM, this.scale.gameSize.width, this.scale.displaySize.width);
      if (pointer.x > corner || pointer.y > corner) {
        this.taps.reset();
      } else if (this.taps.tap(performance.now())) {
        this.label.setVisible(!this.label.visible);
        this.refresh();
      }
    });

    this.time.addEvent({ delay: 500, loop: true, callback: () => this.refresh() });
  }

  override update(_time: number, delta: number): void {
    this.frames.push(delta);
    if (this.frames.length > 300) this.frames.shift();
  }

  /** What the grown-up can read right now, or nothing while hidden. */
  get shown(): string {
    return this.label.visible ? this.label.text : '';
  }

  private refresh(): void {
    if (!this.label.visible || this.frames.length === 0) return;
    const average = 1000 / (this.frames.reduce((sum, ms) => sum + ms, 0) / this.frames.length);
    const slowest = 1000 / Math.max(...this.frames);
    this.label.setText(
      `speed ${average.toFixed(0)}  slowest ${slowest.toFixed(0)}\noffline ${offlineState()}  v${__APP_VERSION__}`,
    );
  }
}
