import { describe, expect, it } from 'vitest';
import { cmToCssPx, cmToUnits, touchSize, unitsPerCssPx } from '../../src/ui/layout';

describe('sizes for small hands', () => {
  it('turns 2 cm into 126 CSS pixels', () => {
    expect(cmToCssPx(2)).toBe(126);
  });

  // The same 2 cm on the glass needs a different number of game units on each screen.
  it.each([
    ['10 inch tablet, 1280x800', 1920, 1280, 189],
    ['8 inch tablet, 960x600', 1920, 960, 252],
    ['wide tablet, 1340x800', 2010, 1340, 189],
    ['drawn 1 to 1', 1920, 1920, 126],
  ])('covers 2 cm on a %s', (_name, gameWidth, displayWidth, units) => {
    expect(cmToUnits(2, gameWidth, displayWidth)).toBeCloseTo(units, 5);
    expect(cmToUnits(2, gameWidth, displayWidth) / unitsPerCssPx(gameWidth, displayWidth)).toBeCloseTo(126, 5);
  });

  it('keeps a big design size but grows a small one', () => {
    expect(touchSize(400, 2, 1920, 1280)).toBe(400);
    expect(touchSize(60, 2, 1920, 1280)).toBeCloseTo(189, 5);
  });

  it('survives a screen that has no size yet', () => {
    expect(unitsPerCssPx(1920, 0)).toBe(1);
  });
});
