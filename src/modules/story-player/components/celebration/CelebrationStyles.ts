import { StyleSheet } from 'react-native';
import { ApplicationStyles, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the Celebration component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    badge: {
      height: scale(120),
      width: scale(120)
    },
    hand: {
      height: scale(62),
      width: scale(62)
    },
    hands: {
      flexDirection: 'row'
    },
    row: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(16),
      justifyContent: 'center',
      left: 0,
      position: 'absolute',
      right: 0
    }
  });

export default styleSheet;
