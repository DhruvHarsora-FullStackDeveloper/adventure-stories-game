import type { SharedValue } from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';
import type { StoryChoice } from '../../StoryMapTypes';

export interface StoryStackProps {
  /** The stories, in the order they follow each other in the stack. */
  stories: StoryChoice[];
  /** Number of the story in front. */
  front: number;
  /** Called when another story comes to the front. */
  onFront: (index: number) => void;
  /** Called with the id of the front story when it is tapped. */
  onPlay: (storyId: string) => void;
  /** Extra style for the stack. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. Each card adds its story id. */
  testID?: string;
}

export const StoryStackDefaultProps = {
  testID: 'story-map'
} as const satisfies Partial<StoryStackProps>;

export interface StackedCardProps {
  story: StoryChoice;
  index: number;
  /** Number of cards in the stack. */
  count: number;
  /** Width of a card in points. */
  width: number;
  /** Which card is in front. In between while the stack moves, and it never stops at an end. */
  turn: SharedValue<number>;
  onPress: (index: number) => void;
  testID: string;
}
