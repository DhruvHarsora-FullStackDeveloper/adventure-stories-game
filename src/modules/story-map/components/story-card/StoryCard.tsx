import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { StoryIcons } from '../../../../assets';
import { useTheme } from '../../../../hooks';
import styleSheet from './StoryCardStyles';
import { StoryCardDefaultProps, type StoryCardProps } from './StoryCardTypes';

/**
 * The StoryCard component: a story to choose, with its picture and the badges earned so far.
 * @param {StoryCardProps} props - The props for the StoryCard component.
 * @returns {React.ReactElement} A React element.
 */
const StoryCard: React.FC<StoryCardProps> = ({
  title,
  cover,
  score,
  share,
  accessibilityLabel,
  onPress,
  customStyle,
  testID = StoryCardDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.card, customStyle, pressed && styles.pressed]}
    >
      <Image source={cover} resizeMode="cover" style={styles.cover} />
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.title}>
        {title}
      </Text>
      <View style={styles.progress}>
        <Image source={StoryIcons.star} resizeMode="contain" style={styles.star} />
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${Math.round(share * 100)}%` }]} />
        </View>
        <Text style={styles.score}>{score}</Text>
      </View>
    </Pressable>
  );
};

export default StoryCard;
StoryCard.displayName = 'StoryCard';
