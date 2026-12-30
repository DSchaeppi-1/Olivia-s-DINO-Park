import type { HintLevel } from '../ui/HintLadder';

/** Every mini-game can do these four things, and passes the shared tests in tests/e2e/minigames.spec.ts. */
export interface MiniGame {
  /** Begins a round. */
  start(): void;
  /** 1: say it another way and wiggle the answer. 2: the ghost hand shows the move. 3: wrong options fade too. */
  hint(level: HintLevel): void;
  /** Answers the current turn for her. */
  autoSolve(): void;
  /** Ends the round: pays once, celebrates, offers another go. */
  finish(): void;
}
