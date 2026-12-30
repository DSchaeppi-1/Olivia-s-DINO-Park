import Phaser from 'phaser';
import { BigButton } from './BigButton';

/** Farther than this and it was a drag, not a tap. In game units. */
const TAP_SLIP = 30;

/** Close enough counts: the middle of the piece only has to reach the edge of its place. */
export function landsIn(
  piece: { x: number; y: number },
  place: { x: number; y: number; width: number; height: number },
  forgive = 0.15,
): boolean {
  return (
    Math.abs(piece.x - place.x) <= place.width * (0.5 + forgive) &&
    Math.abs(piece.y - place.y) <= place.height * (0.5 + forgive)
  );
}

/**
 * Something to move to its place. She can drag it, or tap it and then tap the place.
 * Dropped in the wrong spot, it stays there and nothing is lost.
 */
export class DragPiece {
  readonly piece: BigButton;
  readonly place: BigButton;
  private chosen = false;
  private placed = false;
  private finger: Phaser.Input.Pointer | undefined;

  constructor(
    private readonly scene: Phaser.Scene,
    pieceTexture: string,
    placeTexture: string,
    private readonly onPlaced: () => void,
  ) {
    this.place = new BigButton(scene, placeTexture, 'other', () => this.chosen && this.moveIn());
    this.piece = new BigButton(scene, pieceTexture, 'right');
    scene.input.setDraggable(this.piece);

    const { GAMEOBJECT_DRAG_START, GAMEOBJECT_DRAG, GAMEOBJECT_DRAG_END } = Phaser.Input.Events;
    // Only the finger that picked it up can move it, so a resting palm can't pull it away.
    this.piece.on(GAMEOBJECT_DRAG_START, (p: Phaser.Input.Pointer) => (this.finger ??= p));
    this.piece.on(GAMEOBJECT_DRAG, (p: Phaser.Input.Pointer, x: number, y: number) => {
      if (this.placed || p !== this.finger) return;
      const { width, height } = scene.scale.gameSize;
      this.piece.setPosition(Phaser.Math.Clamp(x, 0, width), Phaser.Math.Clamp(y, 0, height));
    });
    this.piece.on(GAMEOBJECT_DRAG_END, (p: Phaser.Input.Pointer) => {
      if (p !== this.finger) return;
      this.finger = undefined;
      if (this.placed) return;
      const middle = this.piece.getCenter();
      const spot = this.place.getCenter();
      const { displayWidth: width, displayHeight: height } = this.place;
      if (landsIn(middle, { x: spot.x, y: spot.y, width, height })) this.moveIn();
      else if (p.getDistance() < TAP_SLIP) this.choose();
      else this.chosen = false;
    });
  }

  /** Puts the piece in its place, as if she had done it. */
  moveIn(): void {
    if (this.placed) return;
    this.placed = true;
    const { x, y } = this.place.getCenter();
    this.scene.tweens.killTweensOf(this.piece);
    this.scene.tweens.add({ targets: this.piece, x, y: y - this.place.displayHeight * 0.3, angle: 0, duration: 260, ease: 'Back.easeOut' });
    this.onPlaced();
  }

  destroy(): void {
    this.piece.destroy();
    this.place.destroy();
  }

  /** Tapped: it hops to show it is ready, and its place wiggles to show where to tap next. */
  private choose(): void {
    this.chosen = true;
    this.piece.wiggle();
    this.place.wiggle();
  }
}
