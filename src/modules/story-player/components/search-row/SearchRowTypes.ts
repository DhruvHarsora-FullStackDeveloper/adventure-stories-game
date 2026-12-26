import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

export interface SearchRowProps {
  /** The hidden things, in order. */
  items: { id: string; picture: string; found: boolean }[];
  /** Pictures by name. */
  icons: Record<string, ImageSourcePropType>;
  /** Extra style, for example a position. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests; each item adds its name. */
  testID?: string;
}

export const SearchRowDefaultProps = {
  testID: 'search-row'
} as const satisfies Partial<SearchRowProps>;
