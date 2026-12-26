import { useCallback, useEffect, useState } from 'react';
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Backdrop } from '../../../story-player/StoryPlayerTypes';

interface Layer {
  key: number;
  name: Backdrop;
}

/** Milliseconds. A painting that takes longer to load than `patience` is shown anyway. */
const FADE = { time: 650, patience: 900 };

/**
 * The scenes that are on the screen. A new one lies on top of the old one until it has faded in;
 * then the old one is taken away, so only one stays in memory.
 * @param {Backdrop} backdrop - The scene to show.
 * @returns {object} The scenes from back to front, and the function to call when one has faded in.
 */
export const useBackdropLayers = (backdrop: Backdrop) => {
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, name: backdrop }]);
  const top = layers[layers.length - 1];
  if (top.name !== backdrop) {
    // With very quick swipes there is no need to keep more than the last three.
    setLayers([...layers.slice(-2), { key: top.key + 1, name: backdrop }]);
  }
  const settle = useCallback(
    (key: number) => setLayers((now) => now.filter((layer) => layer.key >= key)),
    []
  );
  return { layers, settle };
};

/**
 * Lets a scene appear softly once its painting is loaded.
 * @param {number} layer - Number of the scene. The very first one is there from the start.
 * @param {(layer: number) => void} onShown - Called when it can be seen completely.
 * @returns {object} An animated style, and the function to call when the painting is loaded.
 */
export const useFadeIn = (layer: number, onShown: (layer: number) => void) => {
  const opacity = useSharedValue(layer === 0 ? 1 : 0);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (layer === 0) return undefined;
    if (!ready) {
      const late = setTimeout(onReady, FADE.patience);
      return () => clearTimeout(late);
    }
    opacity.value = withTiming(1, { duration: FADE.time }, (finished) => {
      if (finished) scheduleOnRN(onShown, layer);
    });
    return () => cancelAnimation(opacity);
  }, [layer, onReady, onShown, opacity, ready]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return { style, onReady };
};
