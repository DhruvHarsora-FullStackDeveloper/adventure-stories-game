import { Group } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { Art, Layout, PropMotion } from '../../../stage';
import Part from './Part';

interface FishProps {
  art: Art;
  layout: Layout;
  motion: PropMotion;
  clock: SharedValue<number>;
}

/**
 * Swims under the surface, and leaps when it is tapped.
 * @param {FishProps} props - The props for the Fish piece.
 * @returns {React.ReactElement} A React element.
 */
const Fish: React.FC<FishProps> = ({ art, layout, motion, clock }) => {
  const { tapped } = motion;
  const since = useDerivedValue(() => clock.value - tapped.value);
  const transform = useDerivedValue(() => {
    const swim = Math.sin(clock.value * 0.45);
    const right = Math.cos(clock.value * 0.45) > 0 ? 1 : -1;
    const p = Math.min(1, Math.max(0, since.value / 1.1));
    const leaping = p > 0 && p < 1;
    return [
      { translateX: 985 + swim * 115 },
      {
        translateY:
          868 + Math.sin(clock.value * 1.7) * 5 - (leaping ? Math.sin(p * Math.PI) * 105 : 0)
      },
      { rotate: leaping ? (p - 0.5) * 1.7 * right : 0 },
      { scaleX: right * 0.72 },
      { scaleY: 0.72 },
      { translateX: -60 },
      { translateY: -35 }
    ];
  });
  const opacity = useDerivedValue(() => (since.value > 0 && since.value < 1.1 ? 1 : 0.6));
  return (
    <Group transform={transform} opacity={opacity}>
      <Part art={art} layout={layout} group="fish" part="body" />
    </Group>
  );
};

export default Fish;
Fish.displayName = 'Fish';
