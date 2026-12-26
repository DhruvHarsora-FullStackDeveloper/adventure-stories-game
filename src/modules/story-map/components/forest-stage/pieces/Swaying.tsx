import React from 'react';
import { Image, Pressable, type ImageSourcePropType } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../../../../hooks';
import styleSheet from '../ForestStageStyles';
import { useSway } from '../useForestMotion';
import type { Box } from '../ForestStageTypes';

interface SwayingProps {
  picture: ImageSourcePropType;
  box: Box;
  order: number;
  active: boolean;
  /** Degrees to each side. */
  turn?: number;
  /** Points up and down. */
  lift?: number;
  /** It stands on the ground, so it moves around its foot. */
  footed?: boolean;
}

/**
 * Something that stands, hangs or floats in a scene, and bounces when tapped.
 * @param {SwayingProps} props - The picture, its place, and how it moves.
 * @returns {React.ReactElement} A React element.
 */
const Swaying: React.FC<SwayingProps> = ({
  picture,
  box,
  order,
  active,
  turn = 0,
  lift = 0,
  footed = true
}) => {
  const { styles } = useTheme(styleSheet);
  const { style, bounce } = useSway(order, turn, lift, active);
  return (
    <Animated.View style={[styles.piece, footed && styles.footed, box, style]}>
      {/* Only for fun, so screen readers skip it. */}
      <Pressable accessible={false} disabled={!active} onPressIn={bounce} style={styles.layer}>
        <Image source={picture} resizeMode="contain" style={styles.layer} />
      </Pressable>
    </Animated.View>
  );
};

export default Swaying;
Swaying.displayName = 'Swaying';
