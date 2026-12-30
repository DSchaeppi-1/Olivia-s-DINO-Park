import Phaser from 'phaser';
import { BigButton } from '../ui/BigButton';
import { DragPiece } from '../ui/DragPiece';
import { MiniGameScene, type Turn } from './MiniGameScene';

const COLOURS = { red: 0xff4f6d, blue: 0x2fa8ff, yellow: 0xffd60a };
type Colour = keyof typeof COLOURS;

/** A tiny game that uses the whole toolkit: find the right egg twice, then put one in the nest. Replaced in Step 5. */
export class Practice extends MiniGameScene {
  protected readonly id = 'practice';
  protected readonly turns = 3;
  protected readonly word = 'rex';

  constructor() {
    super('Practice');
  }

  protected newTurn(turn: number, level: number): Turn {
    return turn === this.turns ? this.nestTurn() : this.colourTurn(level + 1);
  }

  private colourTurn(choices: number): Turn {
    const colours = Phaser.Utils.Array.Shuffle(Object.keys(COLOURS) as Colour[]).slice(0, choices);
    const wanted = colours[Math.floor(Math.random() * colours.length)]!;
    const bubble = this.add.image(0, 0, 'bubble');
    const sample = this.add.image(0, 0, 'egg-plain').setTint(COLOURS[wanted]);
    const eggs = colours.map((colour) => {
      const egg: BigButton = new BigButton(
        this,
        'egg-plain',
        colour === wanted ? 'right' : 'wrong',
        () => (colour === wanted ? this.answered() : this.mistake(egg, `is-${colour}`)),
        `egg-${colour}`,
      ).setTint(COLOURS[colour]);
      return egg;
    });
    return {
      ask: `find-${wanted}`,
      again: `touch-${wanted}`,
      right: eggs[colours.indexOf(wanted)]!,
      wrong: eggs.filter((_, i) => colours[i] !== wanted),
      place: (width, height) => {
        bubble.setPosition(width / 2, height * 0.2).setDisplaySize(height * 0.3, height * 0.3);
        sample.setPosition(width / 2, height * 0.195).setScale((height * 0.21) / sample.height);
        eggs.forEach((egg, i) => egg.place(width * ((i + 1) / (eggs.length + 1)), height * 0.62, height * 0.38, 3));
      },
      destroy: () => [bubble, sample, ...eggs].forEach((o) => o.destroy()),
    };
  }

  private nestTurn(): Turn {
    const drag = new DragPiece(this, 'egg-plain', 'nest', () => this.answered());
    drag.piece.setTint(COLOURS.blue);
    return {
      ask: 'egg-in-nest',
      again: 'egg-goes-home',
      right: drag.piece,
      to: drag.place,
      wrong: [],
      place: (width, height) => {
        drag.place.place(width * 0.7, height * 0.66, height * 0.26);
        drag.piece.place(width * 0.24, height * 0.52, height * 0.36, 3);
      },
      solve: () => drag.moveIn(),
      destroy: () => drag.destroy(),
    };
  }
}
