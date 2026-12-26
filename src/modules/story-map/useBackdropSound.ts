import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { MagicalForestAssets } from '../../assets';
import type { Backdrop } from '../story-player/StoryPlayerTypes';

const { ambience } = MagicalForestAssets;
const SOUNDS: Record<Backdrop, number> = {
  forest: ambience.jungle,
  night: ambience.crickets,
  party: ambience.meadow
};
/** Soft enough to talk over; softer still while the guide is speaking. */
const VOLUME = { normal: 0.36, quiet: 0.07 };
/** The sound swells and fades in small steps, so it never starts or stops with a jolt. */
const FADE = { every: 50, step: 0.02 };

/** A sound that repeats, and cannot be heard yet. */
const silentLoop = (source: number): AudioPlayer => {
  const player = createAudioPlayer(source, { keepAudioSessionActive: true });
  player.loop = true;
  player.volume = 0;
  return player;
};

interface BackdropSoundOptions {
  /** The scene that is shown. */
  backdrop: Backdrop;
  /** The start screen is in front and sound is on. */
  playing: boolean;
  /** Somebody is speaking. */
  quiet: boolean;
}

/**
 * The sound of the scene behind the start screen. When the scene changes, the old sound fades out
 * while the new one fades in.
 * @param {BackdropSoundOptions} options - Which sound, whether it plays, and how loud.
 */
export default function useBackdropSound({ backdrop, playing, quiet }: BackdropSoundOptions): void {
  const players = useRef<Partial<Record<Backdrop, AudioPlayer>>>({});
  const [awake, setAwake] = useState(AppState.currentState !== 'background');

  useEffect(() => {
    const all = players.current;
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(
      console.warn
    );
    const subscription = AppState.addEventListener('change', (state) =>
      setAwake(state === 'active')
    );
    return () => {
      subscription.remove();
      for (const name of Object.keys(all) as Backdrop[]) {
        all[name]?.remove();
        delete all[name];
      }
    };
  }, []);

  const loudness = quiet ? VOLUME.quiet : VOLUME.normal;
  const goal = playing ? loudness : 0;
  useEffect(() => {
    const all = players.current;
    // Outside the app there is no time to fade.
    if (!awake) {
      for (const player of Object.values(all)) {
        player.pause();
        player.volume = 0;
      }
      return undefined;
    }
    if (goal > 0) {
      all[backdrop] ??= silentLoop(SOUNDS[backdrop]);
      all[backdrop].play();
    }
    const moving = Object.entries(all).map(([name, player]) => ({
      player,
      volume: player.volume,
      to: name === backdrop ? goal : 0
    }));
    const fade = setInterval(() => {
      let done = true;
      for (const one of moving) {
        const left = one.to - one.volume;
        if (left !== 0) {
          one.volume =
            Math.abs(left) <= FADE.step ? one.to : one.volume + Math.sign(left) * FADE.step;
          one.player.volume = one.volume;
          if (one.volume !== one.to) done = false;
        }
        if (one.volume === 0 && one.to === 0 && one.player.playing) one.player.pause();
      }
      if (done) clearInterval(fade);
    }, FADE.every);
    return () => clearInterval(fade);
  }, [awake, backdrop, goal]);
}
