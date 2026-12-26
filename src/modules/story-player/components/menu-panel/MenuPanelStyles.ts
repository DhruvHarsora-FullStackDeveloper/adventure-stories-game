import { StyleSheet } from 'react-native';
import { Fonts } from '../../../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the MenuPanel component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    cover: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyShade,
      gap: scale(16),
      justifyContent: 'center'
    },
    row: {
      flexDirection: 'row',
      gap: scale(22)
    },
    title: {
      color: Colors[theme]?.storyCream,
      fontFamily: Fonts.story,
      fontSize: scale(38),
      lineHeight: scale(60)
    }
  });

export default styleSheet;
