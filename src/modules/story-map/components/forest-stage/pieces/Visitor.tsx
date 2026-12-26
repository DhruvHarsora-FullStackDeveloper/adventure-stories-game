import React from 'react';
import { Image, Pressable, type ImageSourcePropType } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../../../../hooks';
import styleSheet from '../ForestStageStyles';
import { usePeek } from '../useForestMotion';
import type { PeekSpot } from '../ForestStageTypes';

interface VisitorProps {
  picture: ImageSourcePropType;
  size: number;
  spots: PeekSpot[];
  wait: number;
  active: boolean;
}

/**
 * A friend who looks around the edge of the screen, and hides when tapped.
 * @param {VisitorProps} props - Who, where, and when.
 * @returns {React.ReactElement} A React element.
 */
const Visitor: React.FC<VisitorProps> = ({ picture, size, spots, wait, active }) => {
  const { styles } = useTheme(styleSheet);
  const { spot, style, hide } = usePeek(spots, wait, active);
  const place = { left: spot.left, top: spot.top, width: size, height: size };
  return (
    <Animated.View style={[styles.piece, place, style]}>
      {/* Only a joke, so screen readers skip it. */}
      <Pressable accessible={false} disabled={!active} onPressIn={hide} style={styles.layer}>
        <Image source={picture} resizeMode="contain" style={styles.layer} />
      </Pressable>
    </Animated.View>
  );
};

export default Visitor;
Visitor.displayName = 'Visitor';
