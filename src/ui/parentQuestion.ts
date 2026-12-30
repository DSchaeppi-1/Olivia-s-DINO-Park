/** A times-table question with a two-digit answer. Easy for a grown-up, and random tapping is right about 1 time in 100. */
export class ParentQuestion {
  readonly a: number;
  readonly b: number;
  private typed = '';

  constructor(random: () => number = Math.random) {
    this.a = 4 + Math.floor(random() * 6);
    this.b = 4 + Math.floor(random() * 6);
  }

  get text(): string {
    return `${this.a} × ${this.b} = ${this.typed || '?'}`;
  }

  /** true: let them in. false: wrong, close quietly. undefined: still typing. */
  type(digit: number): boolean | undefined {
    this.typed += digit;
    if (this.typed.length < 2) return undefined;
    return Number(this.typed) === this.a * this.b;
  }
}
