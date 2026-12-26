import type { Size } from '../../stage';
import type { PlayableStory } from '../../StoryPlayerTypes';
import type { StyleProp, ViewStyle } from 'react-native';

export interface StorySceneProps {
  /** The story to play. */
  playable: PlayableStory;
  /** Size of the picture on the screen. */
  screen: Size;
  /** Leaves the story. */
  onHome: () => void;
  /** Extra style for the scene. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const StorySceneDefaultProps = {
  testID: 'story-scene'
} as const satisfies Partial<StorySceneProps>;
