import type { PlayableStory, Reward } from '../../StoryPlayerTypes';
import type { StyleProp, ViewStyle } from 'react-native';

export interface EndPanelProps {
  /** The badge of each part. At the end the child has them all. */
  badges: Reward[];
  /** Picture and name of each discovery. */
  rewards: PlayableStory['rewards'];
  /** Everything there is to find. */
  discoveries: string[];
  /** What the child has found so far. */
  found: string[];
  /** Starts the story over. */
  onAgain: () => void;
  /** Leaves the story. */
  onHome: () => void;
  /** Extra style for the panel. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const EndPanelDefaultProps = {
  testID: 'end-panel'
} as const satisfies Partial<EndPanelProps>;
