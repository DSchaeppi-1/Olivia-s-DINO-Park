import { describe, expect, it } from 'vitest';
import { SecretTaps } from '../../src/ui/SecretTaps';

const run = (taps: SecretTaps, times: number[]) => times.map((t) => taps.tap(t));

describe('grown-up taps', () => {
  it('opens on the fifth quick tap', () => {
    expect(run(new SecretTaps(5, 3000), [0, 200, 400, 600, 800])).toEqual([false, false, false, false, true]);
  });

  it('ignores slow tapping', () => {
    expect(run(new SecretTaps(5, 3000), [0, 1000, 2000, 3000, 4000, 5000])).not.toContain(true);
  });

  it('starts again after opening, and after a tap somewhere else', () => {
    const taps = new SecretTaps(3, 3000);
    expect(run(taps, [0, 100, 200, 300, 400])).toEqual([false, false, true, false, false]);
    taps.reset();
    expect(run(taps, [500, 600])).toEqual([false, false]);
  });
});
