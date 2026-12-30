/**
 * zoo: everything runs.
 * game: she is in a mini-game. Leaves keep filling, nothing falls.
 * paused: menus, bedtime, or the tablet is showing something else.
 */
export type Mode = 'zoo' | 'game' | 'paused';

/** Counts play time only. `now` is injected so tests can move time by hand. */
export class PlayClock {
  private last: number;
  private current: Mode = 'paused';

  constructor(
    private readonly now: () => number,
    private readonly onAdvance: (seconds: number, mode: 'zoo' | 'game') => void,
    /** A longer gap than this between two ticks means the tablet was asleep, not playing. */
    private readonly maxGapMs = 1000,
  ) {
    this.last = now();
  }

  get mode(): Mode {
    return this.current;
  }

  setMode(mode: Mode): void {
    this.tick();
    this.current = mode;
  }

  /** Call every frame. */
  tick(): void {
    const time = this.now();
    const gap = Math.min(Math.max(time - this.last, 0), this.maxGapMs);
    this.last = time;
    if (this.current !== 'paused' && gap > 0) this.onAdvance(gap / 1000, this.current);
  }
}
