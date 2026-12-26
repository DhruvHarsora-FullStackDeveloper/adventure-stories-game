import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the TokenTray component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    picture: {
      height: '100%',
      width: '100%'
    },
    row: {
      alignItems: 'center',
      left: 0,
      position: 'absolute',
      right: 0
    },
    tray: {
      backgroundColor: Colors[theme]?.storyShade,
      borderRadius: scale(40),
      flexDirection: 'row',
      gap: scale(22),
      paddingHorizontal: scale(24),
      paddingVertical: scale(4)
    }
  });

export default styleSheet;
