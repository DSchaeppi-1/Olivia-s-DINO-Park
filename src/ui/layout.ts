/**
 * Sizes for small hands. Plain functions with no Phaser, so they can be unit-tested.
 *
 * The game draws in "game units" on a 1920x1200 canvas that the browser scales to the screen.
 * Children need targets measured in centimetres, so everything tappable is sized through here.
 */

/** Same shape as a 1280x800 tablet, drawn 1.5x larger so it stays sharp on dense screens. */
export const BASE_WIDTH = 1920;
export const BASE_HEIGHT = 1200;

/** Android's reference density: 160 CSS pixels to the inch. */
const CSS_PX_PER_CM = 160 / 2.54;

/** Smallest thing a child is ever asked to tap: 2 cm. */
export const MIN_TARGET_CM = 2;
/** Main choices. */
export const MAIN_TARGET_CM = 3;

export function cmToCssPx(cm: number): number {
  return Math.ceil(cm * CSS_PX_PER_CM);
}

/** How many game units cover one CSS pixel, given how wide the game is drawn on screen. */
export function unitsPerCssPx(gameWidth: number, displayWidth: number): number {
  if (gameWidth <= 0 || displayWidth <= 0) return 1;
  return gameWidth / displayWidth;
}

/** A length in centimetres on the glass, in game units. */
export function cmToUnits(cm: number, gameWidth: number, displayWidth: number): number {
  return cmToCssPx(cm) * unitsPerCssPx(gameWidth, displayWidth);
}

/** The size to draw something: as designed, but never smaller than a child can hit. */
export function touchSize(designed: number, minCm: number, gameWidth: number, displayWidth: number): number {
  return Math.max(designed, cmToUnits(minCm, gameWidth, displayWidth));
}
