import { Circle, Group, Path, RoundedRect, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { ThemeColors } from '../../../../../theme';

interface ClueProps {
  /** 0 hidden, 1 in view. */
  shown: SharedValue<number>;
  colors: ThemeColors;
}

/**
 * Tilly's clue for the cave: three shapes in a speech bubble.
 * @param {ClueProps} props - The props for the Clue piece.
 * @returns {React.ReactElement} A React element.
 */
const Clue: React.FC<ClueProps> = ({ shown, colors }) => {
  const transform = useDerivedValue(() => [{ scale: Math.max(0.001, shown.value) }]);
  const opacity = useDerivedValue(() => Math.min(1, Math.max(0, shown.value * 2)));
  return (
    <Group origin={vec(1190, 690)} transform={transform} opacity={opacity}>
      <Path path="M1190,694 L1222,640 L1262,664 Z" color={colors.storyCream} />
      <RoundedRect x={1205} y={560} width={186} height={108} r={34} color={colors.storyCream} />
      <Circle cx={1246} cy={614} r={19} color={colors.clueCircle} />
      <RoundedRect x={1280} y={596} width={36} height={36} r={5} color={colors.clueSquare} />
      <Path
        path="M1351,590 L1358,606 L1375,608 L1362,619 L1366,636 L1351,627 L1336,636 L1340,619 L1327,608 L1344,606 Z"
        color={colors.clueStar}
      />
    </Group>
  );
};

export default Clue;
Clue.displayName = 'Clue';
