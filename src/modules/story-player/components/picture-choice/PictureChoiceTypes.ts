import type { ChoiceOption } from '../../story';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

export interface PictureChoiceProps {
  /** The answers the child can choose from. */
  options: ChoiceOption[];
  /** Pictures by name. */
  icons: Record<string, ImageSourcePropType>;
  /** Screen reader name of each answer. */
  labels: Record<string, string>;
  /** Width and height of one picture. */
  size: number;
  /** Called with the chosen answer. */
  onChoose: (target: string) => void;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests; each picture adds its name. */
  testID?: string;
}

export const PictureChoiceDefaultProps = {
  testID: 'picture-choice'
} as const satisfies Partial<PictureChoiceProps>;
