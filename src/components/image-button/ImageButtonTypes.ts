import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

export interface ImageButtonProps {
  /** Read by screen readers; the button itself has no text. */
  accessibilityLabel: string;
  /** The picture that is the button. */
  image: ImageSourcePropType;
  /** Called when the button is tapped. */
  onPress: () => void;
  /** `large` for the main action, `medium` for playing again. */
  size?: ImageButtonSize;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export type ImageButtonSize = 'small' | 'medium' | 'large';

export const ImageButtonDefaultProps = {
  size: 'small',
  testID: 'image-button'
} as const satisfies Partial<ImageButtonProps>;
