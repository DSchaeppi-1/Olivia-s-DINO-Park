import { balance } from '../core/content';

export type HintLevel = 1 | 2 | 3;

/** Help that grows while she does nothing. Any touch starts it again. No Phaser, so tests can run time by hand. */
export class HintLadder {
  private idle = 0;
  private given = 0;
  private running = false;
  private isCalm = false;

  constructor(
    private readonly onHint: (level: HintLevel) => void,
    /** Nobody is there: stop talking. */
    private readonly onCalm: () => void,
  ) {}

  get level(): number {
    return this.given;
  }

  get calm(): boolean {
    return this.isCalm;
  }

  /** A new question: count from zero. */
  start(): void {
    this.touch();
    this.running = true;
  }

  stop(): void {
    this.touch();
    this.running = false;
  }

  touch(): void {
    this.idle = 0;
    this.given = 0;
    this.isCalm = false;
  }

  tick(ms: number): void {
    if (!this.running || this.isCalm) return;
    // A longer gap means the tablet was asleep, not that she was thinking.
    this.idle += Math.min(ms, 1000) / 1000;
    const { atSeconds, calmAtSeconds } = balance.hints;
    const next = atSeconds[this.given];
    if (next !== undefined && this.idle >= next) {
      this.given += 1;
      this.onHint(this.given as HintLevel);
    } else if (this.idle >= calmAtSeconds) {
      this.isCalm = true;
      this.onCalm();
    }
  }
}
