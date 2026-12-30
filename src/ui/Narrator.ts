/** Something that can speak one line out loud. */
export interface Voice {
  start(line: string): { ms: number; stop(): void };
}

interface Speech {
  lines: string[];
  gapMs: number;
  onPart?: (index: number) => void;
  onDone?: () => void;
}

/** The only thing in the game that speaks, so two voices can never overlap. A new speech replaces the old one. */
export class Narrator {
  private speech: Speech | undefined;
  private index = 0;
  private left = 0;
  private resting = false;
  private current: { stop(): void } | undefined;
  private readonly watchers = new Set<(line: string | undefined) => void>();

  constructor(private readonly voice: Voice) {}

  get speaking(): boolean {
    return this.speech !== undefined;
  }

  /** Calls back with each line as it starts, and with nothing when it goes quiet. Returns how to stop watching. */
  watch(watcher: (line: string | undefined) => void): () => void {
    this.watchers.add(watcher);
    return () => this.watchers.delete(watcher);
  }

  say(lines: string | string[], more: Partial<Omit<Speech, 'lines'>> = {}): void {
    this.stop();
    this.speech = { gapMs: 120, ...more, lines: [lines].flat() };
    this.index = 0;
    this.begin();
  }

  /** Quiet at once. What was waiting for the end of the speech is not called. */
  stop(): void {
    this.current?.stop();
    this.current = undefined;
    if (!this.speech) return;
    this.speech = undefined;
    this.tell(undefined);
  }

  /** Call every frame. */
  tick(ms: number): void {
    if (!this.speech) return;
    this.left -= ms;
    if (this.left > 0) return;
    if (!this.resting) {
      this.current?.stop();
      this.current = undefined;
      this.index += 1;
      if (this.index >= this.speech.lines.length) {
        const { onDone } = this.speech;
        this.stop();
        onDone?.();
        return;
      }
      this.resting = true;
      this.left = this.speech.gapMs;
      return;
    }
    this.begin();
  }

  private begin(): void {
    const speech = this.speech!;
    const line = speech.lines[this.index]!;
    this.resting = false;
    const spoken = this.voice.start(line);
    this.current = spoken;
    this.left = spoken.ms;
    this.tell(line);
    speech.onPart?.(this.index);
  }

  private tell(line: string | undefined): void {
    for (const watcher of this.watchers) watcher(line);
  }
}
