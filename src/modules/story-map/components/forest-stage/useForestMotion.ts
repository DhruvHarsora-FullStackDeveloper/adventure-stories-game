import { useCallback, useEffect, useState } from 'react';
import {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import type { PeekSpot } from './ForestStageTypes';

const SOFT = Easing.inOut(Easing.sin);
const PEEK_MS = { rise: 700, stay: 1900, sink: 500, pause: 1300 };

/**
 * The glow of the whole forest. It breathes slowly, and is stronger the more has been earned.
 * @param {number} brightness - Part of all badges that has been earned, 0–1.
 * @param {boolean} active - Whether it moves.
 * @returns {object} An animated style with the opacity of the glowing pictures.
 */
export const useGlow = (brightness: number, active: boolean) => {
  const low = 0.1 + brightness * 0.65;
  const high = Math.min(1, low + 0.4);
  const breath = useSharedValue(0);
  useEffect(() => {
    if (active) {
      breath.value = withRepeat(withTiming(1, { duration: 4200, easing: SOFT }), -1, true);
    }
    return () => cancelAnimation(breath);
  }, [active, breath]);
  return useAnimatedStyle(() => ({ opacity: interpolate(breath.value, [0, 1], [low, high]) }));
};

/**
 * A tree in the wind that shakes hard when somebody taps it.
 * @param {number} order - Its number, so no two trees move together.
 * @param {boolean} active - Whether the wind blows.
 * @returns {object} The animated style, how often it was shaken, and the function to shake it.
 */
export const useTree = (order: number, active: boolean) => {
  const wind = useSharedValue(0);
  const shake = useSharedValue(0);
  const [shakes, setShakes] = useState(0);

  const rattle = useCallback(() => {
    const step = (to: number) => withTiming(to, { duration: 75 });
    shake.set(withSequence(step(4), step(-4), step(3.4), step(-3), step(2), withSpring(0)));
    setShakes((n) => n + 1);
  }, [shake]);

  useEffect(() => {
    if (!active) return undefined;
    wind.value = withDelay(
      order * 600,
      withRepeat(
        withSequence(
          withTiming(1.6, { duration: 1700, easing: SOFT }),
          withTiming(-1.2, { duration: 1900, easing: SOFT })
        ),
        -1,
        true
      )
    );
    // A gust now and then, so the child sees that trees can shake.
    const gust = setInterval(rattle, 9000 + order * 3500);
    return () => {
      clearInterval(gust);
      cancelAnimation(wind);
      cancelAnimation(shake);
    };
  }, [active, order, rattle, shake, wind]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wind.value + shake.value}deg` }]
  }));
  return { style, shakes, rattle };
};

/**
 * A leaf that falls once, swinging from side to side.
 * @param {number} drop - How far it falls, in points.
 * @param {number} order - Its number among the falling leaves.
 * @returns {object} An animated style.
 */
export const useFall = (drop: number, order: number) => {
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.value = withDelay(
      order * 130,
      withTiming(1, { duration: 2100 + order * 180, easing: Easing.in(Easing.sin) })
    );
    return () => cancelAnimation(fall);
  }, [fall, order]);
  return useAnimatedStyle(() => ({
    opacity: interpolate(fall.value, [0, 0.05, 0.85, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: Math.sin(fall.value * 9 + order) * drop * 0.08 },
      { translateY: fall.value * drop },
      { rotate: `${Math.sin(fall.value * 8 + order) * 60}deg` }
    ]
  }));
};

/**
 * A lantern that goes on and off by itself and swings a little.
 * @param {number} order - Its number; the lanterns light up one after the other.
 * @param {boolean} active - Whether it changes. Without motion it is simply on.
 * @returns {object} Animated styles for the light and for the whole lantern.
 */
export const useLantern = (order: number, active: boolean) => {
  const light = useSharedValue(1);
  const swing = useSharedValue(0);
  useEffect(() => {
    if (active) {
      const change = (to: number) => withTiming(to, { duration: 260 });
      light.value = withDelay(
        order * 900,
        withRepeat(
          withSequence(
            change(0),
            withDelay(1500, change(1)),
            withTiming(1, { duration: 2300 + order * 200 })
          ),
          -1
        )
      );
      swing.value = withRepeat(
        withSequence(
          withTiming(4, { duration: 1300 + order * 120, easing: SOFT }),
          withTiming(-4, { duration: 1300 + order * 120, easing: SOFT })
        ),
        -1,
        true
      );
    }
    return () => {
      cancelAnimation(light);
      cancelAnimation(swing);
    };
  }, [active, light, order, swing]);
  const lightStyle = useAnimatedStyle(() => ({ opacity: light.value }));
  const swingStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }));
  return { lightStyle, swingStyle };
};

/**
 * A firefly that blinks and drifts.
 * @param {number} order - Its number, so no two blink together.
 * @param {number} reach - How far it drifts, in points.
 * @param {boolean} active - Whether it moves.
 * @returns {object} An animated style.
 */
export const useFirefly = (order: number, reach: number, active: boolean) => {
  const blink = useSharedValue(1);
  const drift = useSharedValue(0);
  useEffect(() => {
    if (active) {
      blink.value = withDelay(
        order * 500,
        withRepeat(withTiming(0.1, { duration: 1100 + order * 130, easing: SOFT }), -1, true)
      );
      drift.value = withRepeat(
        withTiming(1, { duration: 3800 + order * 500, easing: SOFT }),
        -1,
        true
      );
    }
    return () => {
      cancelAnimation(blink);
      cancelAnimation(drift);
    };
  }, [active, blink, drift, order]);
  return useAnimatedStyle(() => ({
    opacity: blink.value,
    transform: [
      { translateX: Math.sin(drift.value * 5 + order) * reach },
      { translateY: Math.cos(drift.value * 4 + order) * reach * 0.6 }
    ]
  }));
};

/**
 * Somebody who looks around the edge of the screen, each time at another spot.
 * @param {PeekSpot[]} spots - Where they can appear, in turn.
 * @param {number} wait - Time before the first look, in milliseconds.
 * @param {boolean} active - Whether they come. Without motion they stay at the first spot.
 * @returns {object} The spot of the moment, an animated style, and a function to hide quickly.
 */
export const usePeek = (spots: PeekSpot[], wait: number, active: boolean) => {
  const [turn, setTurn] = useState(0);
  const out = useSharedValue(active ? 0 : 1);
  const spot = spots[turn % spots.length];
  const { dx, dy, turn: lean } = spot;

  useEffect(() => {
    if (!active) return undefined;
    out.value = 0;
    const { rise, stay, sink, pause } = PEEK_MS;
    const first = turn === 0 ? wait : pause;
    out.value = withDelay(
      first,
      withSequence(
        withTiming(1, { duration: rise, easing: Easing.out(Easing.back(1.4)) }),
        withDelay(stay, withTiming(0, { duration: sink, easing: Easing.in(Easing.quad) }))
      )
    );
    const next = setTimeout(() => setTurn((n) => n + 1), first + rise + stay + sink + 100);
    return () => {
      clearTimeout(next);
      cancelAnimation(out);
    };
  }, [active, out, turn, wait]);

  const hide = useCallback(() => {
    out.set(withTiming(0, { duration: 180 }));
  }, [out]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx * out.value },
      { translateY: dy * out.value },
      { rotate: `${lean * out.value}deg` }
    ]
  }));
  return { spot, style, hide };
};

/**
 * Something that hangs, floats or stands and moves a little. It bounces when tapped.
 * @param {number} order - Its number, so no two move together.
 * @param {number} turn - How far it leans to each side, in degrees.
 * @param {number} lift - How far it floats up and down, in points.
 * @param {boolean} active - Whether it moves.
 * @returns {object} An animated style, and the function that makes it bounce.
 */
export const useSway = (order: number, turn: number, lift: number, active: boolean) => {
  const sway = useSharedValue(0);
  const jump = useSharedValue(0);
  useEffect(() => {
    if (active && (turn || lift)) {
      const half = 1700 + order * 230;
      sway.value = withRepeat(
        withSequence(
          withTiming(1, { duration: half, easing: SOFT }),
          withTiming(-1, { duration: half, easing: SOFT })
        ),
        -1,
        true
      );
    }
    return () => cancelAnimation(sway);
  }, [active, lift, order, sway, turn]);

  const bounce = useCallback(() => {
    jump.set(withSequence(withTiming(1, { duration: 130 }), withSpring(0, { damping: 6 })));
  }, [jump]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: sway.value * lift },
      { rotate: `${sway.value * turn + jump.value * 9}deg` },
      { scale: 1 + jump.value * 0.16 }
    ]
  }));
  return { style, bounce };
};

/**
 * Something that crosses the screen again and again, with a rest in between.
 * @param {{ x: number; y: number }} way - How far it goes, in points.
 * @param {{ first: number; time: number; rest: number }} beat - Milliseconds before the first
 * time, for the way, and between two times.
 * @param {boolean} active - Whether it comes at all.
 * @returns {object} An animated style.
 */
export const useCrossing = (
  { x, y }: { x: number; y: number },
  { first, time, rest }: { first: number; time: number; rest: number },
  active: boolean
) => {
  const way = useSharedValue(0);
  useEffect(() => {
    if (active) {
      way.value = 0;
      way.value = withDelay(
        first,
        withRepeat(
          withSequence(
            withTiming(1, { duration: time, easing: Easing.linear }),
            withDelay(rest, withTiming(0, { duration: 0 }))
          ),
          -1
        )
      );
    }
    return () => cancelAnimation(way);
  }, [active, first, rest, time, way]);
  return useAnimatedStyle(() => ({
    // It is only there while it travels.
    opacity: interpolate(way.value, [0, 0.08, 0.85, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: way.value * x + Math.sin(way.value * 14) * Math.abs(y) * 0.012 },
      { translateY: way.value * y }
    ]
  }));
};

/**
 * Two wings that open and close.
 * @param {boolean} active - Whether it flies.
 * @returns {object} An animated style.
 */
export const useFlutter = (active: boolean) => {
  const wings = useSharedValue(1);
  useEffect(() => {
    if (active)
      wings.value = withRepeat(withTiming(0.35, { duration: 210, easing: SOFT }), -1, true);
    return () => cancelAnimation(wings);
  }, [active, wings]);
  return useAnimatedStyle(() => ({ transform: [{ scaleX: wings.value }] }));
};
