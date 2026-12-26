import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the StoryStack component. The width of the cards comes from the screen size.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    // The first card gives the stack its height, the others lie on top of it.
    piled: {
      position: 'absolute',
      top: 0
    },
    // Cards further back are a little darker.
    shade: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors[theme]?.storyInk,
      borderRadius: scale(24)
    },
    stack: {
      alignItems: 'center'
    }
  });

export default styleSheet;
