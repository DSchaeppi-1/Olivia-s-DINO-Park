import Phaser from 'phaser';
import andika from '@fontsource/andika/files/andika-latin-700-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import bubble from '../assets/art/bubble.svg?url';
import close from '../assets/art/close.svg?url';
import coin from '../assets/art/coin.svg?url';
import eggPlain from '../assets/art/egg-plain.svg?url';
import egg from '../assets/art/egg.svg?url';
import hand from '../assets/art/hand.svg?url';
import home from '../assets/art/home.svg?url';
import jungle from '../assets/art/jungle.svg?url';
import key from '../assets/art/key.svg?url';
import nest from '../assets/art/nest.svg?url';
import play from '../assets/art/play.svg?url';
import practice from '../assets/art/practice.svg?url';
import replay from '../assets/art/replay.svg?url';
import slot from '../assets/art/slot.svg?url';
import star from '../assets/art/star.svg?url';
import chime from '../assets/audio/chime.ogg?url';
import hum from '../assets/audio/hum.ogg?url';

export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.font('Fredoka', fredoka, 'woff2', { weight: '700' });
    this.load.font('Andika', andika, 'woff2', { weight: '700' });
    this.load.svg('jungle', jungle, { width: 2600, height: 1700 });
    this.load.svg('egg', egg, { width: 480, height: 600 });
    this.load.svg('nest', nest, { width: 960, height: 312 });
    this.load.svg('hand', hand, { width: 220, height: 280 });
    this.load.svg('play', play, { width: 360, height: 360 });
    this.load.svg('star', star, { width: 100, height: 100 });
    for (const [name, url] of Object.entries({ bubble, close, home, practice, replay })) {
      this.load.svg(name, url, { width: 360, height: 360 });
    }
    this.load.svg('coin', coin, { width: 300, height: 300 });
    this.load.svg('key', key, { width: 300, height: 300 });
    this.load.svg('slot', slot, { width: 480, height: 420 });
    this.load.svg('egg-plain', eggPlain, { width: 360, height: 456 });
    this.load.audio('chime', chime);
    this.load.audio('hum', hum);
  }

  create(): void {
    this.scene.launch('Caption');
    this.scene.launch('FpsBadge');
    this.scene.start('Title');
    this.scene.bringToTop('Caption');
    this.scene.bringToTop('FpsBadge');
  }
}
