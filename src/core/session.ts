import { balance } from './content';

/** Dino bedtime. It starts fresh each time the game opens, and waits for a hatch, toy or round to finish. */
export class Session {
  private played = 0;
  private busy = 0;

  constructor(private minutes = balance.session.minutes) {}

  advance(seconds: number): void {
    this.played += seconds;
  }

  setMinutes(minutes: number): void {
    this.minutes = minutes;
  }

  /** Call when something starts that bedtime must not cut short. Call the result when it ends. */
  hold(): () => void {
    this.busy += 1;
    let held = true;
    return () => {
      if (held) this.busy -= 1;
      held = false;
    };
  }

  get bedtime(): boolean {
    return this.busy === 0 && this.played >= this.minutes * 60;
  }

  /** Morning: the next session begins. */
  restart(): void {
    this.played = 0;
  }
}
