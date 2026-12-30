import Phaser from 'phaser';
import { Practice } from './games/Practice';
import { saveForOffline } from './offline';
import { Boot } from './scenes/Boot';
import { Play } from './scenes/Play';
import { Title } from './scenes/Title';
import { startServices } from './services';
import { installTestHook } from './testHook';
import { Caption } from './ui/Caption';
import { FpsBadge } from './ui/FpsBadge';
import { BASE_HEIGHT, BASE_WIDTH } from './ui/layout';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#8ed66b',
  banner: false,
  disableContextMenu: true,
  // Phaser hides slow frames by default, which also makes every timer run slow on a slow tablet.
  // Real time matters here: help must come after 7 real seconds, and so must feeding.
  fps: { smoothStep: false },
  // Several fingers can touch at once, so a resting palm doesn't block the finger that is playing.
  input: { activePointers: 5 },
  scale: {
    parent: 'game',
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: BASE_WIDTH,
    height: BASE_HEIGHT,
  },
  scene: [Boot, Title, Play, Practice, Caption, FpsBadge],
});

startServices(game);
saveForOffline();

if (import.meta.env.MODE === 'test') installTestHook(game);
