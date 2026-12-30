import Phaser from 'phaser';
import type { GameId } from '../core/content';
import { JungleScene } from '../scenes/Jungle';
import { clock, narrator, zoo } from '../services';
import { BigButton } from '../ui/BigButton';
import { GhostHand } from '../ui/GhostHand';
import { HintLadder, type HintLevel } from '../ui/HintLadder';
import { WordBuilder, type Word } from '../ui/WordBuilder';
import type { MiniGame } from './MiniGame';

/** One question. The scene around it handles help, mistakes, praise and coins. */
export interface Turn {
  ask: string;
  /** What happens once the question has been said. */
  then?(): void;
  /** The same question in other words. */
  again: string;
  /** What to touch, and where it goes if it has to be moved. */
  right: BigButton;
  to?: BigButton;
  wrong: BigButton[];
  place(width: number, height: number): void;
  /** Shows the answer happening, for autoSolve. */
  solve?(): void;
  destroy(): void;
}

export type Phase = 'asking' | 'cheering' | 'done';

const FADED = 0.25;
const CHEER_MS = 1300;

export abstract class MiniGameScene extends JungleScene implements MiniGame {
  protected abstract readonly id: GameId;
  protected abstract readonly turns: number;
  /** Sounded out at the end of every round. */
  protected abstract readonly word: Word;
  protected abstract newTurn(turn: number, level: number): Turn;

  private hand!: GhostHand;
  private home!: BigButton;
  private ladder!: HintLadder;
  private turn: Turn | undefined;
  private ticket = 0;
  private number = 0;
  private mistakes = 0;
  private fullHelps = 0;
  private helpedThisTurn = false;
  private phase: Phase = 'asking';

  create(): void {
    this.addBackdrop();
    this.hand = new GhostHand(this);
    this.ladder = new HintLadder((level) => this.hint(level), () => this.calmDown());
    this.home = new BigButton(this, 'home', 'home').onLift(() => this.scene.start('Play')).setDepth(90);

    const touched = () => this.touched();
    this.input.on(Phaser.Input.Events.POINTER_DOWN, touched);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => p.isDown && touched());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      narrator.stop();
      clock.setMode('paused');
      this.turn = undefined;
    });

    clock.setMode('game');
    this.start();
    this.keepLaidOut(() => this.placeAll());
    this.announce(this.id);
  }

  override update(_time: number, delta: number): void {
    this.ladder.tick(delta);
  }

  start(): void {
    this.ticket = zoo.startRound(this.id);
    this.number = 0;
    this.fullHelps = 0;
    this.nextTurn();
  }

  hint(level: HintLevel): void {
    const turn = this.turn;
    if (!turn || this.phase === 'cheering') return;
    narrator.say(turn.again);
    if (level === 1) turn.right.wiggle();
    if (level >= 2) this.showMove(turn);
    if (level === 3) {
      turn.wrong.forEach((w) => w.setAlpha(FADED));
      this.countFullHelp();
    }
  }

  autoSolve(): void {
    if (this.phase !== 'asking') return;
    if (this.turn?.solve) this.turn.solve();
    else this.answered();
  }

  finish(): void {
    const { paid } = zoo.finishRound(this.ticket, this.fullHelps);
    this.turn?.destroy();
    this.phase = 'done';
    const replay = new BigButton(this, 'replay', 'other', () => this.start());
    const word = new WordBuilder(this, this.word);
    const coins = Array.from({ length: paid }, () => this.add.image(0, 0, 'coin'));
    this.turn = {
      ask: 'well-done',
      then: () => word.play(narrator),
      again: 'again',
      right: replay,
      wrong: [],
      place: (width, height) => {
        word.place(width / 2, height * 0.21, width * 0.5);
        const size = height * 0.12;
        coins.forEach((coin, i) =>
          coin.setPosition(width / 2 + (i - (coins.length - 1) / 2) * size * 1.2, height * 0.44).setDisplaySize(size, size),
        );
        replay.place(width / 2, height * 0.72, height * 0.3, 3);
      },
      destroy: () => [replay, word, ...coins].forEach((o) => o.destroy()),
    };
    this.ask();
  }

  /** What tests can see. */
  peek() {
    return {
      phase: this.phase,
      turn: this.number,
      turns: this.turns,
      hint: this.ladder.level,
      calm: this.ladder.calm,
      hand: this.hand.visible,
      faded: (this.turn?.wrong ?? []).filter((w) => w.visible && w.alpha < 1).length,
      fullHelps: this.fullHelps,
    };
  }

  /** Call when she gets it. */
  protected answered(): void {
    if (this.phase !== 'asking') return;
    this.phase = 'cheering';
    this.ladder.stop();
    this.hand.hide();
    this.sound.play('chime');
    narrator.say('yes');
    this.sparkle(this.turn!.to ?? this.turn!.right);
    this.time.delayedCall(CHEER_MS, () => (this.number < this.turns ? this.nextTurn() : this.finish()));
  }

  /** Call when she picks something else. It names what she picked, then narrows the choice, then shows the answer. */
  protected mistake(picked: BigButton, itsName: string): void {
    if (this.phase !== 'asking') return;
    this.mistakes += 1;
    narrator.say(this.mistakes >= 3 ? [itsName, this.turn!.again] : itsName);
    // After the touch itself has been handled, which clears earlier help.
    this.time.delayedCall(1, () => {
      const turn = this.turn;
      if (!turn || this.phase !== 'asking') return;
      if (this.mistakes === 2) this.putAway(picked);
      if (this.mistakes >= 3) {
        turn.wrong.forEach((w) => this.putAway(w));
        this.showMove(turn);
        this.countFullHelp();
      } else turn.right.wiggle();
    });
  }

  private nextTurn(): void {
    this.turn?.destroy();
    this.number += 1;
    this.mistakes = 0;
    this.helpedThisTurn = false;
    this.phase = 'asking';
    this.turn = this.newTurn(this.number, zoo.levelOf(this.id));
    this.ask();
  }

  private ask(): void {
    this.hand.hide();
    this.placeAll();
    const turn = this.turn!;
    narrator.say(turn.ask, { onDone: () => turn === this.turn && turn.then?.() });
    this.ladder.start();
  }

  private touched(): void {
    if (this.ladder.calm) narrator.say(this.turn!.ask);
    this.ladder.touch();
    this.hand.hide();
    this.turn?.wrong.forEach((w) => w.setAlpha(1));
  }

  private calmDown(): void {
    narrator.stop();
    this.hand.hide();
  }

  private showMove({ right, to }: Turn): void {
    if (to) this.hand.drag(right, to);
    else this.hand.press(right);
  }

  private countFullHelp(): void {
    if (this.helpedThisTurn || this.phase !== 'asking') return;
    this.helpedThisTurn = true;
    this.fullHelps += 1;
  }

  private putAway(choice: BigButton): void {
    choice.setVisible(false).disableInteractive();
  }

  private placeAll(): void {
    const { width, height } = this.scale.gameSize;
    this.hand.hide();
    this.home.place(width - height * 0.13, height * 0.13, height * 0.17);
    this.turn?.place(width, height);
  }

  private sparkle(around: BigButton): void {
    const { x, y } = around.getCenter();
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2;
      const star = this.add.image(x, y, 'star').setScale(0.5).setDepth(80);
      this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * around.displayWidth,
        y: y + Math.sin(angle) * around.displayWidth * 0.8,
        angle: 180,
        alpha: { value: 0, ease: 'Quint.easeIn' },
        duration: 1100,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }
}
