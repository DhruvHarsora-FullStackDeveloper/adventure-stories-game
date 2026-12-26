import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

export interface StoryCardProps {
  title: string;
  cover: ImageSourcePropType;
  /** For example "4 / 10". */
  score: string;
  /** Part of the badges that has been earned, 0–1. */
  share: number;
  /** Read by screen readers. */
  accessibilityLabel: string;
  onPress: () => void;
  /** Extra style for the card. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const StoryCardDefaultProps = {
  testID: 'story-card'
} as const satisfies Partial<StoryCardProps>;
