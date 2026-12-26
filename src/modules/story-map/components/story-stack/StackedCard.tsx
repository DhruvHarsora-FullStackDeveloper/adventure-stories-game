import React from 'react';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import StoryCard from '../story-card';
import { stackPose } from './StackPose';
import styleSheet from './StoryStackStyles';
import type { StackedCardProps } from './StoryStackTypes';

/**
 * One card at its place in the stack.
 * @param {StackedCardProps} props - The props for the StackedCard component.
 * @returns {React.ReactElement} A React element.
 */
const StackedCard: React.FC<StackedCardProps> = ({
  story,
  index,
  count,
  width,
  turn,
  onPress,
  testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { title, cover, score, share, label } = story;

  const placeStyle = useAnimatedStyle(() => {
    const { back, shift, size } = stackPose(index - turn.get(), count);
    return {
      zIndex: 100 - Math.round(back * 20),
      transform: [{ translateX: shift * width }, { scale: size }]
    };
  });
  const shadeStyle = useAnimatedStyle(() => ({
    opacity: Math.min(stackPose(index - turn.get(), count).back, 1) * 0.28
  }));

  return (
    <Animated.View style={[{ width }, index > 0 && styles.piled, placeStyle]}>
      <StoryCard
        title={title}
        cover={cover}
        score={score}
        share={share}
        accessibilityLabel={label}
        testID={testID}
        onPress={() => onPress(index)}
      />
      <Animated.View pointerEvents="none" style={[styles.shade, shadeStyle]} />
    </Animated.View>
  );
};

export default StackedCard;
StackedCard.displayName = 'StackedCard';
