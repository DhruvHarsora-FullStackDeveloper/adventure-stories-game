import React from 'react';
import { Image, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ZoomIn } from 'react-native-reanimated';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import styleSheet from './SearchRowStyles';
import { SearchRowDefaultProps, type SearchRowProps } from './SearchRowTypes';

/**
 * The SearchRow component: shows what there is to find, faint at first and bright once found.
 * @param {SearchRowProps} props - The props for the SearchRow component.
 * @returns {React.ReactElement} A React element.
 */
const SearchRow: React.FC<SearchRowProps> = ({
  items,
  icons,
  customStyle,
  testID = SearchRowDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      entering={FadeInDown.duration(350)}
      exiting={FadeOutDown.duration(250)}
      pointerEvents="none"
      testID={testID}
      style={[styles.row, customStyle]}
    >
      {items.map(({ id, picture, found }) => (
        <View
          key={id}
          accessible
          accessibilityLabel={
            found ? Strings.StoryPlayer.labelFound : Strings.StoryPlayer.labelStillHidden
          }
          testID={`${testID}-${id}`}
          style={[styles.item, found && styles.itemFound]}
        >
          <Animated.View
            key={String(found)}
            entering={found ? ZoomIn.springify() : undefined}
            style={[styles.picture, !found && styles.waiting]}
          >
            <Image source={icons[picture]} resizeMode="contain" style={styles.fill} />
          </Animated.View>
        </View>
      ))}
    </Animated.View>
  );
};

export default SearchRow;
SearchRow.displayName = 'SearchRow';
