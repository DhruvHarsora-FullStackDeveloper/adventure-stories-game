import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Easing,
  makeMutable,
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
  type SharedValue
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { endOf, planMotion, poseAt, standAt } from './Motion';
import { clampCamera, type Camera, type Size } from './World';
import type { ActorId, Prop, Speaker, Story } from '../story';

export const ACTORS: ActorId[] = ['mia', 'oliver', 'pip'];
/** Who can be heard. The narrator is never seen, so has no mouth to move. */
const FACES = ['mia', 'oliver', 'pip', 'tilly', 'twinkle', 'owl'] as const;
const OFF_STAGE = { x: -1000, y: 735 };

export interface PropMotion {
  /** 0 hidden, 1 in view. */
  shown: SharedValue<number>;
  /** Clock time of the last tap. */
  tapped: SharedValue<number>;
}

const SHOW_MILLISECONDS = { fade: 700, pop: 350, rise: 900, roll: 2200, fly: 1800 };
/** Followers set off a little later, so friends never walk through each other. */
const FOLLOW_DELAY = { walk: 0.25, hop: 0.7 };
const PARTY_SECONDS = 2.8;

const easingFor = (appear: NonNullable<Prop['appear']>, visible: boolean) => {
  if (appear === 'fade') return Easing.linear;
  if (appear === 'roll' || appear === 'fly') return Easing.inOut(Easing.cubic);
  return visible ? Easing.out(Easing.back(1.6)) : Easing.in(Easing.quad);
};

/** Makes the moving values of every prop once, for the life of the stage. */
const makeProps = (story: Story): Record<string, Record<string, PropMotion>> =>
  Object.fromEntries(
    Object.entries(story.scenes).map(([id, { props }]) => [
      id,
      Object.fromEntries(
        Object.entries(props).map(([name, prop]) => [
          name,
          { shown: makeMutable(prop.always ? 1 : 0), tapped: makeMutable(-10) }
        ])
      )
    ])
  );

/**
 * Everything that moves. All motion is a function of one clock, so stopping the clock pauses the
 * whole picture.
 * @param {Story} story - The story being played.
 * @param {Size} screen - The size of the picture on the screen.
 * @param {boolean} paused - Whether time stands still.
 * @param {() => void} onLand - Called each time somebody lands a hop.
 * @returns {object} The moving values to draw, and the controls the story uses.
 */
export default function useStage(story: Story, screen: Size, paused: boolean, onLand: () => void) {
  const clock = useSharedValue(0);
  const mia = useSharedValue(standAt(OFF_STAGE));
  const oliver = useSharedValue(standAt(OFF_STAGE));
  const pip = useSharedValue(standAt(OFF_STAGE));
  /** Clock time when the current move is over; 0 when nobody is moving. */
  const arrival = useSharedValue(0);
  const cameraX = useSharedValue(1000);
  const cameraY = useSharedValue(450);
  const zoom = useSharedValue(1);
  /** 1 hides the picture while the scene changes. */
  const veil = useSharedValue(1);
  const level = useSharedValue(0);
  /** Eases to 1 while everybody dances. */
  const dance = useSharedValue(0);
  /** Clock time when the latest celebration began. */
  const partyFrom = useSharedValue(0);
  const [props] = useState(() => makeProps(story));
  const speaking = {
    mia: useSharedValue(0),
    oliver: useSharedValue(0),
    pip: useSharedValue(0),
    tilly: useSharedValue(0),
    twinkle: useSharedValue(0),
    owl: useSharedValue(0)
  };
  const levels = {
    mia: useDerivedValue(() => level.value * speaking.mia.value),
    oliver: useDerivedValue(() => level.value * speaking.oliver.value),
    pip: useDerivedValue(() => level.value * speaking.pip.value),
    tilly: useDerivedValue(() => level.value * speaking.tilly.value),
    twinkle: useDerivedValue(() => level.value * speaking.twinkle.value),
    owl: useDerivedValue(() => level.value * speaking.owl.value)
  };

  const frame = useFrameCallback((info) => {
    // Cap the step so a slow frame never makes anyone jump ahead.
    clock.set(clock.get() + Math.min(info.timeSincePreviousFrame ?? 0, 64) / 1000);
  }, false);
  useEffect(() => frame.setActive(!paused), [frame, paused]);

  const arrived = useRef<(() => void) | null>(null);
  const finishMove = useCallback(() => {
    arrived.current?.();
    arrived.current = null;
  }, []);
  useAnimatedReaction(
    () => arrival.value > 0 && clock.value >= arrival.value,
    (done, before) => {
      if (done && !before) {
        arrival.set(0);
        scheduleOnRN(finishMove);
      }
    }
  );

  const poses = {
    mia: useDerivedValue(() => poseAt(mia.value, clock.value)),
    oliver: useDerivedValue(() => poseAt(oliver.value, clock.value)),
    pip: useDerivedValue(() => poseAt(pip.value, clock.value))
  };
  useAnimatedReaction(
    () => poses.mia.value.landed + poses.oliver.value.landed,
    (now, before) => {
      if (before !== null && now > before) scheduleOnRN(onLand);
    }
  );

  // Shots are chosen by the story; the screen only decides the exact framing.
  // The size lives in a ref so that resizing (foldables, split screen) only
  // reframes the picture and never restarts the scene.
  const target = useRef<Camera>({ x: 1000, y: 450, zoom: 1 });
  const size = useRef(screen);
  const aim = useCallback(
    (duration: number) => {
      const to = clampCamera(target.current, size.current);
      const timing = { duration, easing: Easing.inOut(Easing.cubic) };
      cameraX.set(withTiming(to.x, timing));
      cameraY.set(withTiming(to.y, timing));
      zoom.set(withTiming(to.zoom, timing));
    },
    [cameraX, cameraY, zoom]
  );
  useEffect(() => {
    size.current = screen;
    aim(0);
  }, [aim, screen]);

  const controls = useMemo(() => {
    const motions = { mia, oliver, pip };
    return {
      place(scene: string, name: string) {
        arrived.current = null;
        arrival.set(0);
        dance.set(withTiming(0, { duration: 200 }));
        const place = story.scenes[scene].places[name];
        for (const who of ACTORS) motions[who].set(standAt(place[who] ?? OFF_STAGE));
      },
      move(scene: string, name: string, from: string) {
        const { routes, places } = story.scenes[scene];
        const { via, end, mode } = routes[name];
        let start = clock.get() + 0.05;
        let over = start;
        // Oliver leads and Mia follows. Somebody who stays put does not walk the route.
        for (const who of ['oliver', 'mia', 'pip'] as const) {
          const a = places[from][who];
          const b = places[end][who];
          if (!a || !b || (a.x === b.x && a.y === b.y)) continue;
          const motion = planMotion([a, ...via, b], start, mode === 'hop');
          motions[who].set(motion);
          over = Math.max(over, endOf(motion));
          start += FOLLOW_DELAY[mode];
        }
        return new Promise<void>((resolve) => {
          arrived.current = resolve;
          arrival.set(over);
        });
      },
      /** Everybody dances. Resolves when they have danced for a while; they go on until told. */
      celebrate() {
        partyFrom.set(clock.get());
        dance.set(withTiming(1, { duration: 250 }));
        return new Promise<void>((resolve) => {
          arrived.current = resolve;
          arrival.set(clock.get() + PARTY_SECONDS);
        });
      },
      calmDown() {
        dance.set(withTiming(0, { duration: 300 }));
      },
      /** Returns how long the camera needs, in milliseconds. */
      camera(scene: string, name: string, instantly = false): number {
        const shot = story.scenes[scene].shots[name];
        const changed = target.current !== shot;
        target.current = shot;
        const duration = changed && !instantly ? 1000 : 0;
        aim(duration);
        return duration;
      },
      /** Returns how long the change takes, in milliseconds. */
      show(scene: string, name: string, visible: boolean, instantly = false): number {
        const appear = story.scenes[scene].props[name].appear ?? 'fade';
        const duration = instantly ? 0 : SHOW_MILLISECONDS[appear];
        const { shown } = props[scene][name];
        shown.set(withTiming(visible ? 1 : 0, { duration, easing: easingFor(appear, visible) }));
        return duration;
      },
      poke(scene: string, name: string) {
        props[scene][name]?.tapped.set(clock.get());
      },
      speak(speaker: Speaker | null) {
        for (const who of FACES) {
          speaking[who].set(withTiming(speaker === who ? 1 : 0, { duration: 220 }));
        }
        if (!speaker) level.set(withTiming(0, { duration: 80 }));
      },
      level(value: number) {
        level.set(withTiming(value, { duration: 50 }));
      },
      /** Covers or uncovers the picture. Returns how long it takes, in milliseconds. */
      veil(covered: boolean): number {
        veil.set(withTiming(covered ? 1 : 0, { duration: 450 }));
        return 450;
      }
    };
    // Shared values keep the same identity for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aim, story]);

  return {
    clock,
    poses,
    cameraX,
    cameraY,
    zoom,
    veil,
    props,
    speaking,
    levels,
    dance,
    partyFrom,
    controls
  };
}

export type Stage = ReturnType<typeof useStage>;
