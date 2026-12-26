import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, type ThemeMode } from '../../theme';

/**
 * A StyleSheet object that contains all of the Story player screen styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the screen styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    root: {
      backgroundColor: Colors[theme]?.storyBackdrop,
      flex: 1
    }
  });

export default styleSheet;
