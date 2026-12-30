import Phaser from 'phaser';
import { saveForOffline } from './offline';
import { Boot } from './scenes/Boot';
import { Play } from './scenes/Play';
import { Title } from './scenes/Title';
import { installTestHook } from './testHook';
import { FpsBadge } from './ui/FpsBadge';
import { BASE_HEIGHT, BASE_WIDTH } from './ui/layout';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#8ed66b',
  banner: false,
  disableContextMenu: true,
  // Several fingers can touch at once, so a resting palm doesn't block the finger that is playing.
  input: { activePointers: 5 },
  scale: {
    parent: 'game',
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: BASE_WIDTH,
    height: BASE_HEIGHT,
  },
  scene: [Boot, Title, Play, FpsBadge],
});

saveForOffline();

if (import.meta.env.MODE === 'test') installTestHook(game);
