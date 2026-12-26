import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Skia, type SkImage } from '@shopify/react-native-skia';
import { Image } from 'react-native';
import type { Box } from '../story';
import type { StoryAssets } from '../StoryPlayerTypes';

/** Decoded pictures by name. */
export type Art = Record<string, SkImage | undefined>;

/** Where each trimmed cut-out sits inside its character's own drawing. */
export type Layout = Record<string, Record<string, Box>>;

/** The scene in view and everything needed to draw it. */
export interface SceneArt {
  scene: string;
  art: Art;
}

/** Old pictures are let go a moment after the new scene is drawn. */
const RELEASE_AFTER = 1500;

/**
 * Decodes one picture. A picture that cannot be read is left out, so the story can carry on.
 * @param {number} source - The bundled picture.
 * @returns {Promise<SkImage | undefined>} The decoded picture.
 */
async function decode(source: number): Promise<SkImage | undefined> {
  try {
    const data = await Skia.Data.fromURI(Image.resolveAssetSource(source)?.uri ?? '');
    return Skia.Image.MakeImageFromEncoded(data) ?? undefined;
  } catch (error) {
    console.warn('A picture could not be loaded.', error);
    return undefined;
  }
}

const decodeAll = async (sources: Record<string, number>): Promise<Art> =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(sources).map(async ([name, source]) => [name, await decode(source)] as const)
    )
  );

const release = (art: Art) => Object.values(art).forEach((image) => image?.dispose());

/**
 * Keeps only the current scene's pictures in memory, plus the next one once it has been prepared.
 * The characters are in every scene, so they stay loaded.
 * @param {StoryAssets} assets - All pictures of the story.
 * @returns {object} The scene in view, and functions to prepare and show another one.
 */
export default function useSceneArt(assets: StoryAssets) {
  const [current, setCurrent] = useState<SceneArt | null>(null);
  const cast = useRef<Promise<Art> | null>(null);
  const loads = useRef(new Map<string, Promise<Art>>());
  const showing = useRef<string | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const prepare = useCallback(
    (scene: string): Promise<Art> => {
      const known = loads.current.get(scene);
      if (known) return known;
      const load = decodeAll(assets.scenes[scene]);
      loads.current.set(scene, load);
      return load;
    },
    [assets]
  );

  const show = useCallback(
    async (scene: string): Promise<void> => {
      cast.current ??= decodeAll(assets.cast);
      const [people, pictures] = await Promise.all([cast.current, prepare(scene)]);
      showing.current = scene;
      setCurrent({ scene, art: { ...people, ...pictures } });
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        for (const [id, load] of loads.current) {
          if (id === scene || id === assets.after[scene] || showing.current !== scene) continue;
          loads.current.delete(id);
          load.then(release);
        }
      }, RELEASE_AFTER);
      timers.current.add(timer);
    },
    [assets, prepare]
  );

  useEffect(() => {
    const waiting = timers.current;
    const loaded = loads.current;
    return () => {
      waiting.forEach(clearTimeout);
      loaded.forEach((load) => load.then(release));
      loaded.clear();
      cast.current?.then(release);
      cast.current = null;
    };
  }, []);

  return useMemo(() => ({ current, prepare, show }), [current, prepare, show]);
}
