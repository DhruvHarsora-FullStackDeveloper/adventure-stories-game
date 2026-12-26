import { Group, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { Art, Layout } from '../../../stage';
import Part from './Part';

interface FaceProps {
  art: Art;
  layout: Layout;
  group: string;
  mouth: [number, number];
  clock: SharedValue<number>;
  /** Loudness of the current line, 0–1. */
  level: SharedValue<number>;
  blinkOffset: number;
}

/**
 * Eyelids and mouth, shared by every talking character.
 * @param {FaceProps} props - The props for the Face piece.
 * @returns {React.ReactElement} A React element.
 */
const Face: React.FC<FaceProps> = ({ art, layout, group, mouth, clock, level, blinkOffset }) => {
  const lids = useDerivedValue(() => ((clock.value + blinkOffset) % 3.9 < 0.14 ? 1 : 0));
  const talking = useDerivedValue(() => (level.value > 0.08 ? 1 : 0));
  const resting = useDerivedValue(() => 1 - talking.value);
  const open = useDerivedValue(() => [{ scaleY: 0.25 + level.value * 0.85 }]);
  return (
    <>
      <Group opacity={lids}>
        <Part art={art} layout={layout} group={group} part="lids" />
      </Group>
      <Group opacity={resting}>
        <Part art={art} layout={layout} group={group} part="smile" />
      </Group>
      <Group opacity={talking} origin={vec(...mouth)} transform={open}>
        <Part art={art} layout={layout} group={group} part="mouth" />
      </Group>
    </>
  );
};

export default Face;
Face.displayName = 'Face';
