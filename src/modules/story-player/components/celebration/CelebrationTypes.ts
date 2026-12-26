import type { Reward } from '../../StoryPlayerTypes';
import type { StyleProp, ViewStyle } from 'react-native';

export interface CelebrationProps {
  /** The badge that was just earned, if any. */
  badge: Reward | null;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const CelebrationDefaultProps = {
  testID: 'celebration'
} as const satisfies Partial<CelebrationProps>;
