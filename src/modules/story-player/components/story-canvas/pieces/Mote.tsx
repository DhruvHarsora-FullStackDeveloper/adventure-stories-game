import { Circle, Group, RadialGradient, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { ThemeColors } from '../../../../../theme';

interface MoteProps {
  x: number;
  y: number;
  size: number;
  phase: number;
  clock: SharedValue<number>;
  colors: ThemeColors;
}

/**
 * A speck of light that drifts through the air.
 * @param {MoteProps} props - The props for the Mote piece.
 * @returns {React.ReactElement} A React element.
 */
const Mote: React.FC<MoteProps> = ({ x, y, size, phase, clock, colors }) => {
  const transform = useDerivedValue(() => [
    { translateX: x + Math.sin(clock.value * 0.31 + phase) * 60 },
    { translateY: y + Math.sin(clock.value * 0.47 + phase * 2) * 34 }
  ]);
  const opacity = useDerivedValue(() => 0.3 + 0.35 * Math.sin(clock.value * 1.3 + phase * 3));
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={size}>
        <RadialGradient c={vec(0, 0)} r={size} colors={[colors.moteCore, colors.moteEdge]} />
      </Circle>
    </Group>
  );
};

export default Mote;
Mote.displayName = 'Mote';
