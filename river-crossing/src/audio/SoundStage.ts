import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { levels, LEVELS_PER_SECOND, lineAudio, riverAudio, soundAudio, type SoundName } from './sources';

type Current = {
  line: string;
  player: AudioPlayer;
  subscription: { remove(): void };
  finish: (completed: boolean) => void;
  /** Unpaused milliseconds left before we stop waiting for the audio. */
  patience: number;
};

const TICK = 250;
const patienceFor = (line: string) => ((levels[line]?.length ?? 60) / LEVELS_PER_SECOND) * 1000 + 2500;

/** One voice at a time, short sound effects, and the river in the background. */
export class SoundStage {
  private current: Current | null = null;
  private paused = false;
  private muted = false;
  private readonly river: AudioPlayer;
  private readonly sounds: Record<SoundName, AudioPlayer>;
  private readonly watchdog: ReturnType<typeof setInterval>;

  constructor(private readonly onLevel: (level: number) => void) {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(console.warn);
    this.river = this.make(riverAudio);
    this.river.loop = true;
    this.river.volume = 0.4;
    this.sounds = Object.fromEntries(
      Object.entries(soundAudio).map(([name, source]) => [name, this.make(source)]),
    ) as Record<SoundName, AudioPlayer>;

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

  private make(source: number, updateInterval = 500) {
    const player = createAudioPlayer(source, { updateInterval, keepAudioSessionActive: true });
    player.muted = this.muted;
    return player;
  }

  /** Resolves true when the line is over, or false if something replaced it. */
  say(line: string): Promise<boolean> {
    this.hush();
    return new Promise((resolve) => {
      const player = this.make(lineAudio[line], 50);
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (this.current?.player !== player) return;
        if (status.didJustFinish) this.current.finish(true);
        else if (status.playing) {
          this.onLevel(levels[line]?.[Math.round(status.currentTime * LEVELS_PER_SECOND)] ?? 0);
        }
      });
      const finish = (completed: boolean) => {
        this.current = null;
        subscription.remove();
        player.remove();
        this.onLevel(0);
        resolve(completed);
      };
      this.current = { line, player, subscription, finish, patience: patienceFor(line) };
      if (!this.paused) player.play();
    });
  }

  hush() {
    this.current?.finish(false);
  }

  /** Starts the current line again. Returns false if nobody is speaking. */
  restart(): boolean {
    if (!this.current) return false;
    this.current.patience = patienceFor(this.current.line);
    this.current.player.seekTo(0).catch(console.warn);
    return true;
  }

  play(name: SoundName) {
    const player = this.sounds[name];
    player.seekTo(0).catch(console.warn);
    player.play();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    for (const player of [this.river, this.current?.player]) {
      if (paused) player?.pause();
      else player?.play();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    for (const player of [this.river, this.current?.player, ...Object.values(this.sounds)]) {
      if (player) player.muted = muted;
    }
  }

  dispose() {
    clearInterval(this.watchdog);
    this.hush();
    this.river.remove();
    for (const player of Object.values(this.sounds)) player.remove();
  }
}
