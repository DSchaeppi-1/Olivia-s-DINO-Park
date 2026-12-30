import Phaser from 'phaser';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import egg from '../assets/art/egg.svg?url';
import hand from '../assets/art/hand.svg?url';
import jungle from '../assets/art/jungle.svg?url';
import nest from '../assets/art/nest.svg?url';
import play from '../assets/art/play.svg?url';
import star from '../assets/art/star.svg?url';
import chime from '../assets/audio/chime.ogg?url';

export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.font('Fredoka', fredoka, 'woff2', { weight: '700' });
    this.load.svg('jungle', jungle, { width: 2600, height: 1700 });
    this.load.svg('egg', egg, { width: 480, height: 600 });
    this.load.svg('nest', nest, { width: 960, height: 312 });
    this.load.svg('hand', hand, { width: 220, height: 280 });
    this.load.svg('play', play, { width: 360, height: 360 });
    this.load.svg('star', star, { width: 100, height: 100 });
    this.load.audio('chime', chime);
  }

  create(): void {
    this.scene.launch('FpsBadge');
    this.scene.start('Title');
    this.scene.bringToTop('FpsBadge');
  }
}
