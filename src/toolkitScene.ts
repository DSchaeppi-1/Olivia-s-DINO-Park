import Phaser from 'phaser';
import { JungleScene } from './scenes/Jungle';
import { narrator } from './services';
import { CoinSlot } from './ui/CoinSlot';
import { ParentGate } from './ui/ParentGate';
import { ParentQuestion } from './ui/parentQuestion';
import { WordBuilder, type Word } from './ui/WordBuilder';

/** Shows the pieces no screen uses yet, so they can be tested. Test builds only. */
export class Toolkit extends JungleScene {
  private show: { place(width: number, height: number): void } | undefined;
  private slot?: CoinSlot;
  private gate?: ParentGate;
  private word?: WordBuilder;
  private paid = 0;
  private allowed?: boolean;
  private litLog: [number, string][] = [];

  constructor() {
    super('Toolkit');
  }

  create(): void {
    this.slot = this.gate = this.word = this.allowed = this.show = undefined;
    this.paid = 0;
    this.litLog = [];
    this.addBackdrop();
    const stop = narrator.watch((line) => {
      if (line !== undefined) this.time.delayedCall(0, () => this.litLog.push([this.word?.current ?? -1, line]));
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stop();
      narrator.stop();
    });
    this.keepLaidOut((width, height) => this.show?.place(width, height));
    this.announce('toolkit');
  }

  coinSlot(price: number): void {
    this.use((this.slot = new CoinSlot(this, price, narrator, () => (this.paid += 1))));
  }

  parentGate(): void {
    const gate = new ParentGate(this, (ok) => {
      this.allowed = ok;
      this.show = undefined;
      this.gate = undefined;
    }, new ParentQuestion(() => 0.5));
    this.gate = gate;
    this.use({ place: (w, h) => gate.place(w, h, this.scale.displaySize.width) });
  }

  wordBuilder(word: Word): void {
    const builder = (this.word = new WordBuilder(this, word));
    this.use({ place: (w, h) => builder.place(w / 2, h * 0.45, w * 0.8) });
    builder.play(narrator);
  }

  peek() {
    return {
      filled: this.slot?.filled ?? 0,
      paid: this.paid,
      gate: this.gate?.question.text,
      allowed: this.allowed,
      lit: this.word?.current,
      litLog: this.litLog,
    };
  }

  private use(shown: { place(width: number, height: number): void }): void {
    this.show = shown;
    const { width, height } = this.scale.gameSize;
    shown.place(width, height);
  }
}
