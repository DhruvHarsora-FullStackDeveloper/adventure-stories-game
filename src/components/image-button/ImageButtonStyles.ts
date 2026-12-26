import { StyleSheet } from 'react-native';
import { ApplicationStyles, scale, type ThemeMode } from '../../theme';

/**
 * Style function for the ImageButton component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    image: {
      height: '100%',
      width: '100%'
    },
    large: {
      height: scale(124),
      width: scale(124)
    },
    medium: {
      height: scale(92),
      width: scale(92)
    },
    pressed: {
      transform: [{ scale: 0.9 }]
    },
    small: {
      height: scale(60),
      width: scale(60)
    }
  });

export default styleSheet;
