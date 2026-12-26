import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Easing,
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Scene, Speaker } from '../story/types';
import { endOf, planMotion, poseAt, standAt } from './motion';
import { clampCamera, type Size } from './world';

/**
 * Everything that moves. All motion is a function of one clock, so stopping
 * the clock pauses the whole picture.
 */
export function useStage(scene: Scene, screen: Size, paused: boolean, onLand: () => void) {
  const clock = useSharedValue(0);
  const mia = useSharedValue(standAt(scene.places.offLeft.mia));
  const oliver = useSharedValue(standAt(scene.places.offLeft.oliver));
  /** Clock time when the current move is over; 0 when nobody is moving. */
  const arrival = useSharedValue(0);
  const cameraX = useSharedValue(1000);
  const cameraY = useSharedValue(450);
  const zoom = useSharedValue(1);
  const turtle = useSharedValue(0);
  const clue = useSharedValue(0);
  const flowerTap = useSharedValue(-10);
  const fishTap = useSharedValue(-10);
  const level = useSharedValue(0);
  const speaking = {
    mia: useSharedValue(0),
    oliver: useSharedValue(0),
    tilly: useSharedValue(0),
  };
  const levels = {
    mia: useDerivedValue(() => level.value * speaking.mia.value),
    oliver: useDerivedValue(() => level.value * speaking.oliver.value),
    tilly: useDerivedValue(() => level.value * speaking.tilly.value),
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
    },
  );

  const miaPose = useDerivedValue(() => poseAt(mia.value, clock.value));
  const oliverPose = useDerivedValue(() => poseAt(oliver.value, clock.value));
  useAnimatedReaction(
    () => miaPose.value.landed + oliverPose.value.landed,
    (now, before) => {
      if (before !== null && now > before) scheduleOnRN(onLand);
    },
  );

  // Shots are chosen by the story; the screen only decides the exact framing.
  // The size lives in a ref so that resizing (foldables, split screen) only
  // reframes the picture and never restarts the scene.
  const target = useRef(scene.shots.wide);
  const size = useRef(screen);
  const aim = useCallback(
    (duration: number) => {
      const to = clampCamera(target.current, size.current);
      const timing = { duration, easing: Easing.inOut(Easing.cubic) };
      cameraX.set(withTiming(to.x, timing));
      cameraY.set(withTiming(to.y, timing));
      zoom.set(withTiming(to.zoom, timing));
    },
    [cameraX, cameraY, zoom],
  );
  useEffect(() => {
    size.current = screen;
    aim(0);
  }, [aim, screen]);

  const controls = useMemo(
    () => ({
      place(name: string) {
        arrived.current = null;
        arrival.set(0);
        mia.set(standAt(scene.places[name].mia));
        oliver.set(standAt(scene.places[name].oliver));
      },
      move(name: string, from: string) {
        const { via, end, mode } = scene.routes[name];
        const start = clock.get() + 0.05;
        const hop = mode === 'hop';
        const lead = planMotion([scene.places[from].oliver, ...via, scene.places[end].oliver], start, hop);
        const follow = planMotion([scene.places[from].mia, ...via, scene.places[end].mia], start + (hop ? 0.7 : 0.25), hop);
        oliver.set(lead);
        mia.set(follow);
        return new Promise<void>((resolve) => {
          arrived.current = resolve;
          arrival.set(Math.max(endOf(lead), endOf(follow)));
        });
      },
      camera(name: string) {
        const changed = target.current !== scene.shots[name];
        target.current = scene.shots[name];
        aim(1000);
        return changed;
      },
      turtle(up: boolean) {
        turtle.set(withTiming(up ? 1 : 0, { duration: 900, easing: up ? Easing.out(Easing.back(1.6)) : Easing.in(Easing.quad) }));
      },
      clue(visible: boolean) {
        clue.set(withTiming(visible ? 1 : 0, { duration: 350, easing: visible ? Easing.out(Easing.back(1.8)) : Easing.in(Easing.quad) }));
      },
      poke(what: 'flower' | 'fish') {
        (what === 'flower' ? flowerTap : fishTap).set(clock.get());
      },
      speak(speaker: Speaker | null) {
        for (const who of ['mia', 'oliver', 'tilly'] as const) {
          speaking[who].set(withTiming(speaker === who ? 1 : 0, { duration: 220 }));
        }
        if (!speaker) level.set(withTiming(0, { duration: 80 }));
      },
      level(value: number) {
        level.set(withTiming(value, { duration: 50 }));
      },
    }),
    // Shared values keep the same identity for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [aim, scene],
  );

  return { clock, miaPose, oliverPose, cameraX, cameraY, zoom, turtle, clue, flowerTap, fishTap, speaking, levels, controls };
}

export type Stage = ReturnType<typeof useStage>;
