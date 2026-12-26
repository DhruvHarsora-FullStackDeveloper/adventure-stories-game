import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { StoryAssets } from '../StoryPlayerTypes';

const LEVELS_PER_SECOND = 20;

type Current = {
  line: string;
  player: AudioPlayer;
  subscription: { remove(): void };
  finish: (completed: boolean) => void;
  /** Unpaused milliseconds left before we stop waiting for the audio. */
  patience: number;
};

const TICK = 250;

/** One voice at a time, short sound effects, and the forest in the background. */
export class SoundStage {
  private current: Current | null = null;
  private paused = false;
  private muted = false;
  private background: { name: string; player: AudioPlayer } | null = null;
  private readonly sounds: Record<string, AudioPlayer>;
  /** Effects that were cut off by a pause. */
  private interrupted: AudioPlayer[] = [];
  private readonly watchdog: ReturnType<typeof setInterval>;

  constructor(
    private readonly assets: Pick<StoryAssets, 'lines' | 'levels' | 'effects' | 'ambience'>,
    private readonly onLevel: (level: number) => void
  ) {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers'
    }).catch(console.warn);
    this.sounds = Object.fromEntries(
      Object.entries(assets.effects).map(([name, source]) => [name, this.make(source)])
    );

    // If a recording fails to play, the story must carry on without it.
    this.watchdog = setInterval(() => {
      if (!this.current || this.paused) return;
      this.current.patience -= TICK;
      if (this.current.patience <= 0) {
        console.warn(`Narration "${this.current.line}" did not finish; continuing the story.`);
        this.current.finish(true);
      }
    }, TICK);
  }

  private patienceFor(line: string) {
    const length = this.assets.levels[line]?.length ?? 60;
    return (length / LEVELS_PER_SECOND) * 1000 + 2500;
  }

  private make(source: number, updateInterval = 500) {
    const player = createAudioPlayer(source, {
      updateInterval,
      keepAudioSessionActive: true
    });
    player.muted = this.muted;
    return player;
  }

  /** Resolves true when the line is over, or false if something replaced it. */
  say(line: string): Promise<boolean> {
    this.hush();
    return new Promise((resolve) => {
      const player = this.make(this.assets.lines[line], 50);
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (this.current?.player !== player) return;
        if (status.didJustFinish) this.current.finish(true);
        else if (status.playing) {
          this.onLevel(
            this.assets.levels[line]?.[Math.round(status.currentTime * LEVELS_PER_SECOND)] ?? 0
          );
        }
      });
      const finish = (completed: boolean) => {
        this.current = null;
        subscription.remove();
        player.remove();
        this.onLevel(0);
        resolve(completed);
      };
      this.current = {
        line,
        player,
        subscription,
        finish,
        patience: this.patienceFor(line)
      };
      if (!this.paused) player.play();
    });
  }

  hush() {
    this.current?.finish(false);
  }

  /** Starts the current line again. Returns false if nobody is speaking. */
  restart(): boolean {
    if (!this.current) return false;
    this.current.patience = this.patienceFor(this.current.line);
    this.current.player.seekTo(0).catch(console.warn);
    return true;
  }

  /** Changes the sound of the surroundings. */
  ambience(name: string) {
    if (this.background?.name === name) return;
    this.background?.player.remove();
    const player = this.make(this.assets.ambience[name]);
    player.loop = true;
    player.volume = 0.4;
    this.background = { name, player };
    if (!this.paused) player.play();
  }

  play(name: string) {
    const player = this.sounds[name];
    if (!player) return;
    player.seekTo(0).catch(console.warn);
    player.play();
  }

  setPaused(paused: boolean) {
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) {
      this.interrupted = Object.values(this.sounds).filter((player) => player.playing);
      for (const player of this.interrupted) player.pause();
    } else {
      for (const player of this.interrupted) player.play();
      this.interrupted = [];
    }
    for (const player of [this.background?.player, this.current?.player]) {
      if (paused) player?.pause();
      else player?.play();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    for (const player of [
      this.background?.player,
      this.current?.player,
      ...Object.values(this.sounds)
    ]) {
      if (player) player.muted = muted;
    }
  }

  dispose() {
    clearInterval(this.watchdog);
    this.hush();
    this.background?.player.remove();
    for (const player of Object.values(this.sounds)) player.remove();
  }
}
