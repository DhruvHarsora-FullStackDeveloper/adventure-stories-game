import type { TokenTurn } from '../../StoryPlayerTypes';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

export interface TokenTrayProps extends TokenTurn {
  /** Picture of each token. */
  icons: Record<string, ImageSourcePropType>;
  /** Screen reader name of each token. */
  labels: Record<string, string>;
  /** Width and height of one token. */
  size: number;
  /** Offers a token for one place; returns true when it belongs there. */
  onOffer: (token: string, slot: number) => boolean;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests; each token adds its name. */
  testID?: string;
}

export const TokenTrayDefaultProps = {
  testID: 'token-tray'
} as const satisfies Partial<TokenTrayProps>;

export interface TokenProps extends Pick<TokenTrayProps, 'gaps' | 'anyOrder' | 'size' | 'onOffer'> {
  token: string;
  picture: ImageSourcePropType;
  label: string;
  /** This is the right token and the child needs a hint: it starts to nod. */
  nodding: boolean;
  testID: string;
}
