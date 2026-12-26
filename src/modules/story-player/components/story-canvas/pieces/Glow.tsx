import { Circle, Group, RadialGradient, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { Box } from '../../../story';
import type { ThemeColors } from '../../../../../theme';

interface GlowProps {
  /** The touch area to light up. */
  box: Box;
  clock: SharedValue<number>;
  colors: ThemeColors;
}

/**
 * A soft golden light around something that can be tapped.
 * @param {GlowProps} props - The props for the Glow piece.
 * @returns {React.ReactElement} A React element.
 */
const Glow: React.FC<GlowProps> = ({ box, clock, colors }) => {
  const { x, y, width, height } = box;
  const pulse = useDerivedValue(() => 0.7 + Math.sin(clock.value * 3.6) * 0.3);
  const transform = useDerivedValue(() => [{ scale: 1 + Math.sin(clock.value * 3.6) * 0.03 }]);
  const cx = x + width / 2;
  const cy = y + height / 2 + 12;
  return (
    <Group opacity={pulse} origin={vec(cx, cy)} transform={transform}>
      <Group origin={vec(cx, cy)} transform={[{ scaleY: height / width }]}>
        <Circle cx={cx} cy={cy} r={width * 0.62}>
          <RadialGradient
            c={vec(cx, cy)}
            r={width * 0.62}
            colors={[colors.glowCore, colors.glowMiddle, colors.glowEdge]}
            positions={[0, 0.62, 1]}
          />
        </Circle>
      </Group>
    </Group>
  );
};

export default Glow;
Glow.displayName = 'Glow';
