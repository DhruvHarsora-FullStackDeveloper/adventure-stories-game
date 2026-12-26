import React from 'react';
import { Image } from 'react-native';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../../assets';
import { useTheme } from '../../../../../hooks';
import styleSheet from '../ForestStageStyles';
import { useLantern } from '../useForestMotion';
import type { StageLayout } from '../StageLayout';

const { lanternBlue, lanternOff, lanternRed, lanternYellow } = MagicalForestAssets.pictures;
const LIT = {
  Red: lanternRed,
  Blue: lanternBlue,
  Yellow: lanternYellow,
  YellowRight: lanternYellow
};

interface LanternProps {
  color: StageLayout['lanterns'][number]['color'];
  box: StageLayout['lanterns'][number]['box'];
  order: number;
  active: boolean;
}

/**
 * A lantern that goes on and off.
 * @param {LanternProps} props - Its color, place, number, and whether it changes.
 * @returns {React.ReactElement} A React element.
 */
const Lantern: React.FC<LanternProps> = ({ color, box, order, active }) => {
  const { styles } = useTheme(styleSheet);
  const { lightStyle, swingStyle } = useLantern(order, active);
  return (
    <Animated.View pointerEvents="none" style={[styles.lantern, box, swingStyle]}>
      <Image source={lanternOff} resizeMode="contain" style={styles.layer} />
      <Animated.Image source={LIT[color]} resizeMode="contain" style={[styles.layer, lightStyle]} />
    </Animated.View>
  );
};

export default Lantern;
Lantern.displayName = 'Lantern';
