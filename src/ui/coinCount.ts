/** Paying coin by coin. Nothing is spent until the last one is in, so stopping halfway loses nothing. */
export class CoinCount {
  private inside = 0;

  constructor(readonly price: number) {}

  get count(): number {
    return this.inside;
  }

  get paid(): boolean {
    return this.inside >= this.price;
  }

  /** The number to say out loud, or undefined if it was already paid. */
  add(): number | undefined {
    if (this.paid) return undefined;
    this.inside += 1;
    return this.inside;
  }
}
