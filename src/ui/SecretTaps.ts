/** Counts quick taps in a row, for grown-up-only things a child won't find by accident. */
export class SecretTaps {
  private times: number[] = [];

  constructor(
    private readonly needed: number,
    private readonly withinMs: number,
  ) {}

  /** Returns true on the tap that completes the run. */
  tap(now: number): boolean {
    this.times = this.times.filter((t) => now - t < this.withinMs);
    this.times.push(now);
    if (this.times.length < this.needed) return false;
    this.times = [];
    return true;
  }

  reset(): void {
    this.times = [];
  }
}
