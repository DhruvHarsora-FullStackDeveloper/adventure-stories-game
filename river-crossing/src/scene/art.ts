import { useImage, type SkImage } from '@shopify/react-native-skia';
import layoutJson from '../../assets/art/layout.json';
import type { StoneSymbol } from '../story/types';
import type { Rect } from './world';

/** Where each trimmed cut-out sits inside its character's own drawing. */
export const layout: Record<string, Record<string, Rect>> = layoutJson;

const sources = {
  far: require('../../assets/art/far.jpg'),
  land: require('../../assets/art/land.webp'),
  foreground: require('../../assets/art/foreground.webp'),
  flower: require('../../assets/art/flower.png'),
  'bridge-back': require('../../assets/art/bridge-back.png'),
  'bridge-front': require('../../assets/art/bridge-front.png'),
  'stone-sun': require('../../assets/art/stone-sun.png'),
  'stone-moon': require('../../assets/art/stone-moon.png'),
  'stone-heart': require('../../assets/art/stone-heart.png'),
  'stone-empty': require('../../assets/art/stone-empty.png'),
  'fish-body': require('../../assets/art/fish-body.png'),
  'mia-armBack': require('../../assets/art/mia-armBack.png'),
  'mia-armFront': require('../../assets/art/mia-armFront.png'),
  'mia-body': require('../../assets/art/mia-body.png'),
  'mia-head': require('../../assets/art/mia-head.png'),
  'mia-legBack': require('../../assets/art/mia-legBack.png'),
  'mia-legFront': require('../../assets/art/mia-legFront.png'),
  'mia-lids': require('../../assets/art/mia-lids.png'),
  'mia-mouth': require('../../assets/art/mia-mouth.png'),
  'mia-smile': require('../../assets/art/mia-smile.png'),
  'oliver-armBack': require('../../assets/art/oliver-armBack.png'),
  'oliver-armFront': require('../../assets/art/oliver-armFront.png'),
  'oliver-body': require('../../assets/art/oliver-body.png'),
  'oliver-earBack': require('../../assets/art/oliver-earBack.png'),
  'oliver-earFront': require('../../assets/art/oliver-earFront.png'),
  'oliver-head': require('../../assets/art/oliver-head.png'),
  'oliver-legBack': require('../../assets/art/oliver-legBack.png'),
  'oliver-legFront': require('../../assets/art/oliver-legFront.png'),
  'oliver-lids': require('../../assets/art/oliver-lids.png'),
  'oliver-mouth': require('../../assets/art/oliver-mouth.png'),
  'oliver-smile': require('../../assets/art/oliver-smile.png'),
  'tilly-body': require('../../assets/art/tilly-body.png'),
  'tilly-flipper': require('../../assets/art/tilly-flipper.png'),
  'tilly-head': require('../../assets/art/tilly-head.png'),
  'tilly-lids': require('../../assets/art/tilly-lids.png'),
  'tilly-mouth': require('../../assets/art/tilly-mouth.png'),
  'tilly-smile': require('../../assets/art/tilly-smile.png'),
};

export type ArtName = keyof typeof sources;
export type Art = Record<ArtName, SkImage>;

const names = Object.keys(sources) as ArtName[];

/** All scene art, or null until every image is decoded. */
export function useArt(): Art | null {
  // The list never changes, so the hooks always run in the same order.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const images = names.map((name) => useImage(sources[name]));
  if (images.some((image) => image === null)) return null;
  return Object.fromEntries(names.map((name, i) => [name, images[i]])) as Art;
}

export const tokenArt: Record<StoneSymbol, number> = {
  sun: require('../../assets/art/token-sun.png'),
  moon: require('../../assets/art/token-moon.png'),
  heart: require('../../assets/art/token-heart.png'),
};

export const uiArt = {
  pause: require('../../assets/art/button-pause.png'),
  play: require('../../assets/art/button-play.png'),
  soundOn: require('../../assets/art/button-soundOn.png'),
  soundOff: require('../../assets/art/button-soundOff.png'),
  textOn: require('../../assets/art/button-textOn.png'),
  textOff: require('../../assets/art/button-textOff.png'),
  repeat: require('../../assets/art/button-repeat.png'),
  again: require('../../assets/art/button-again.png'),
  star: require('../../assets/art/star.png'),
  tilly: require('../../assets/art/portrait-tilly.png'),
} as const;
