import Phaser from 'phaser';
import { narrator } from '../services';
import { hasRecording, textOf } from './speech';

/** For the grown-up trying the game before the voices exist: shows each line that can only be hummed so far. */
export class Caption extends Phaser.Scene {
  constructor() {
    super('Caption');
  }

  create(): void {
    const label = this.add
      .text(0, 0, '', { fontFamily: 'Andika', fontStyle: '700', fontSize: 46, color: '#1d5c2e', backgroundColor: '#ffffffd9' })
      .setPadding(28, 10)
      .setOrigin(0.5, 1)
      .setVisible(false);
    narrator.watch((line) => {
      if (line === undefined || hasRecording(this.game, line)) label.setVisible(false);
      else {
        const { width, height } = this.scale.gameSize;
        label.setText(textOf(line)).setPosition(width / 2, height - 24).setVisible(true);
      }
    });
  }
}
