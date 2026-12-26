import type { Speaker } from '../../story';
import type { StyleProp, ViewStyle } from 'react-native';

export interface SubtitleProps {
  /** The words being spoken. */
  text: string;
  /** Who says them; colors the edge of the bubble. */
  speaker: Speaker;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const SubtitleDefaultProps = {
  testID: 'subtitle'
} as const satisfies Partial<SubtitleProps>;
