import Phaser from 'phaser';
import { browserStore, keepForever } from './core/browserStore';
import { SaveFile } from './core/save';
import { offlineState } from './offline';

export interface GameHook {
  scenes(): string[];
  /** Everything that can be tapped, in CSS pixels on the page. */
  targets(): { name: string; x: number; y: number; width: number; height: number }[];
  handVisible(): boolean;
  badge(): string;
  offline(): string;
  sound(): { state: string; played: number; peak: number };
  /** The real save, until the zoo scene uses it itself. */
  save: { open(): SaveFile; keep(): Promise<boolean> };
}

declare global {
  interface Window {
    __game?: GameHook;
  }
}

/** Lets the automatic tests look inside the canvas. Only ever included in test builds. */
export function installTestHook(game: Phaser.Game): void {
  let played = 0;
  let peak = 0;
  let analyser: AnalyserNode | undefined;

  game.events.once(Phaser.Core.Events.READY, () => {
    const sound = game.sound as Phaser.Sound.WebAudioSoundManager;
    const play = sound.play.bind(sound);
    sound.play = ((key: string, config?: Phaser.Types.Sound.SoundConfig) => {
      played++;
      return play(key, config);
    }) as typeof sound.play;

    // Listen to what actually leaves the game, so a silent "played" sound is caught.
    analyser = sound.context.createAnalyser();
    sound.masterVolumeNode.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    setInterval(() => {
      analyser!.getFloatTimeDomainData(samples);
      for (const s of samples) peak = Math.max(peak, Math.abs(s));
    }, 20);
  });

  const active = () => game.scene.getScenes(true);

  window.__game = {
    scenes: () => active().map((s) => s.scene.key),
    targets: () => {
      const canvas = game.canvas.getBoundingClientRect();
      const k = canvas.width / game.scale.gameSize.width;
      return active().flatMap((scene) =>
        scene.children.list
          .filter((o) => o.input?.enabled)
          .map((o) => {
            const image = o as Phaser.GameObjects.Image;
            const b = image.getBounds();
            return {
              name: image.texture.key,
              x: canvas.left + b.centerX * k,
              y: canvas.top + b.centerY * k,
              width: b.width * k,
              height: b.height * k,
            };
          }),
      );
    },
    handVisible: () =>
      active().some((s) => s.children.list.some((o) => (o as Phaser.GameObjects.Image).texture?.key === 'hand' && (o as Phaser.GameObjects.Image).visible)),
    badge: () => (game.scene.getScene('FpsBadge') as unknown as { shown: string }).shown,
    offline: () => offlineState(),
    sound: () => ({ state: (game.sound as Phaser.Sound.WebAudioSoundManager).context.state, played, peak }),
    save: { open: () => new SaveFile(browserStore()), keep: () => keepForever() },
  };
}
