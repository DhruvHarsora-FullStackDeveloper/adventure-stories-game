import React from 'react';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../../assets';
import { useTheme } from '../../../../../hooks';
import styleSheet from '../ForestStageStyles';
import { useFirefly } from '../useForestMotion';
import type { Box } from '../ForestStageTypes';
import type { ImageSourcePropType } from 'react-native';

interface FireflyProps {
  box: Box;
  order: number;
  active: boolean;
  /** Something else that twinkles, and does not fly. */
  picture?: ImageSourcePropType;
}

/**
 * A blinking firefly, or a twinkling star.
 * @param {FireflyProps} props - Its place, number, picture, and whether it moves.
 * @returns {React.ReactElement} A React element.
 */
const Firefly: React.FC<FireflyProps> = ({ box, order, active, picture }) => {
  const { styles } = useTheme(styleSheet);
  const style = useFirefly(order, picture ? 0 : box.width * 0.9, active);
  return (
    <Animated.Image
      source={picture ?? MagicalForestAssets.pictures.firefly}
      resizeMode="contain"
      style={[styles.piece, box, style]}
    />
  );
};

export default Firefly;
Firefly.displayName = 'Firefly';
