import React, { useEffect } from 'react';
import { Image, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn
} from 'react-native-reanimated';
import { StoryIcons as icons } from '../../../../assets';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import { scale } from '../../../../theme';
import styleSheet from './CelebrationStyles';
import { CelebrationDefaultProps, type CelebrationProps } from './CelebrationTypes';

/** Half of the time from one clap to the next, in milliseconds. */
const CLAP = 150;
// Worked out once, because animations cannot call `scale`.
const REACH = scale(30);
const APART = scale(6);

/** A pair of clapping hands. */
const ClappingHands: React.FC = () => {
  const { styles } = useTheme(styleSheet);
  /** 0 apart, 1 together. */
  const together = useSharedValue(0);
  useEffect(() => {
    together.set(
      withRepeat(withTiming(1, { duration: CLAP, easing: Easing.in(Easing.quad) }), -1, true)
    );
    return () => cancelAnimation(together);
  }, [together]);

  const left = useAnimatedStyle(() => ({
    transform: [
      { translateX: together.get() * REACH - APART },
      { rotate: `${8 + together.get() * 10}deg` }
    ]
  }));
  const right = useAnimatedStyle(() => ({
    transform: [
      { translateX: APART - together.get() * REACH },
      { rotate: `${-8 - together.get() * 10}deg` },
      { scaleX: -1 }
    ]
  }));

  return (
    <View style={styles.hands}>
      <Animated.Image source={icons.handClap} resizeMode="contain" style={[styles.hand, left]} />
      <Animated.Image source={icons.handClap} resizeMode="contain" style={[styles.hand, right]} />
    </View>
  );
};

/**
 * The Celebration component: clapping hands, around a badge if one was earned.
 * @param {CelebrationProps} props - The props for the Celebration component.
 * @returns {React.ReactElement} A React element.
 */
const Celebration: React.FC<CelebrationProps> = ({
  badge,
  customStyle,
  testID = CelebrationDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      accessible
      accessibilityLabel={badge?.label ?? Strings.StoryPlayer.labelClapping}
      entering={ZoomIn.springify()}
      exiting={FadeOut.duration(250)}
      pointerEvents="none"
      testID={testID}
      style={[styles.row, customStyle]}
    >
      <ClappingHands />
      {badge && (
        <>
          <Image source={badge.picture} resizeMode="contain" style={styles.badge} />
          <ClappingHands />
        </>
      )}
    </Animated.View>
  );
};

export default Celebration;
Celebration.displayName = 'Celebration';
