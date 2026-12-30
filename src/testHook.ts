import Phaser from 'phaser';
import type { Voice } from './ui/Narrator';
import { browserStore, keepForever } from './core/browserStore';
import { SaveFile } from './core/save';
import type { MiniGameScene, Phase } from './games/MiniGameScene';
import { offlineState } from './offline';
import { narrator, zoo } from './services';
import { Toolkit } from './toolkitScene';

export interface GameHook {
  scenes(): string[];
  /** Everything that can be tapped, in CSS pixels on the page. */
  targets(): { name: string; role?: string; x: number; y: number; width: number; height: number }[];
  handVisible(): boolean;
  open(scene: string): void;
  /** The mini-game on screen. */
  mini(): { phase: Phase; turn: number; turns: number; hint: number; calm: boolean; hand: boolean; faded: number; fullHelps: number } | undefined;
  autoSolve(): void;
  setLevel(game: string, level: number): void;
  coins(): number;
  /** Every line spoken so far, and the most voices ever heard at once. */
  voice(): { said: string[]; now: number; most: number };
  /** Puts one piece of the toolkit on the Toolkit screen. */
  try(piece: 'coinSlot' | 'parentGate' | 'wordBuilder', what?: number | string): void;
  toolkit(): { filled: number; paid: number; gate?: string; allowed?: boolean; lit?: number; litLog: [number, string][] };
  /** Things that would pile up if a screen didn't clean up after itself. */
  leftovers(): Record<string, number>;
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
  const mini = () => active().find((s) => 'autoSolve' in s) as MiniGameScene | undefined;

  const voice = { said: [] as string[], now: 0, most: 0 };
  // Wraps the voice itself, underneath the narrator, so an overlap can't hide.
  const speaker = (narrator as unknown as { voice: Voice }).voice;
  const begin = speaker.start.bind(speaker);
  speaker.start = (line) => {
    const spoken = begin(line);
    let open = true;
    voice.said.push(line);
    voice.now += 1;
    voice.most = Math.max(voice.most, voice.now);
    return {
      ms: spoken.ms,
      stop: () => {
        if (open) voice.now -= 1;
        open = false;
        spoken.stop();
      },
    };
  };
  game.scene.add('Toolkit', Toolkit);

  window.__game = {
    scenes: () => active().map((s) => s.scene.key),
    targets: () => {
      const canvas = game.canvas.getBoundingClientRect();
      const k = canvas.width / game.scale.gameSize.width;
      return active().flatMap((scene) =>
        scene.children.list
          .filter((o) => o.input?.enabled && (o as Phaser.GameObjects.Image).visible && o.getData('role') !== 'shade')
          .map((o) => {
            const image = o as Phaser.GameObjects.Image;
            const b = image.getBounds();
            return {
              name: image.name || image.texture.key,
              role: image.getData('role'),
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
    open: (scene) => {
      active()
        .filter((s) => !['Caption', 'FpsBadge'].includes(s.scene.key))
        .forEach((s) => s.scene.stop());
      game.scene.start(scene);
    },
    mini: () => mini()?.peek(),
    autoSolve: () => mini()?.autoSolve(),
    setLevel: (id, level) => {
      zoo.state.games[id as 'practice'] = { level, cleanRounds: 0 };
    },
    coins: () => zoo.state.coins,
    voice: () => voice,
    try: (piece, what) => (game.scene.getScene('Toolkit') as unknown as Record<string, (x: unknown) => void>)[piece]!(what),
    toolkit: () => (game.scene.getScene('Toolkit') as Toolkit).peek(),
    leftovers: () => {
      const all = game.scene.scenes;
      const count = (e: Phaser.Events.EventEmitter) => e.eventNames().reduce((n, name) => n + e.listenerCount(name), 0);
      return {
        objects: all.reduce((n, s) => n + (s.children?.length ?? 0), 0),
        tweens: all.reduce((n, s) => n + (s.tweens?.getTweens().length ?? 0), 0),
        textures: game.textures.getTextureKeys().length,
        gameListeners: count(game.events),
        scaleListeners: count(game.scale),
        sceneListeners: all.reduce((n, s) => n + count(s.sys.events), 0),
        soundListeners: count(game.sound as unknown as Phaser.Events.EventEmitter),
        sounds: (game.sound as unknown as { sounds: unknown[] }).sounds.length,
      };
    },
    badge: () => (game.scene.getScene('FpsBadge') as unknown as { shown: string }).shown,
    offline: () => offlineState(),
    sound: () => ({ state: (game.sound as Phaser.Sound.WebAudioSoundManager).context.state, played, peak }),
    save: { open: () => new SaveFile(browserStore()), keep: () => keepForever() },
  };
}
