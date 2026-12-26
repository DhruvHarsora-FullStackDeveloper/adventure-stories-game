import { StyleSheet } from 'react-native';
import { ApplicationStyles, type ThemeMode } from '../../../../theme';

/**
 * Style function for the StoryScene component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    floating: {
      position: 'absolute'
    },
    scene: {
      ...StyleSheet.absoluteFill
    }
  });

export default styleSheet;
