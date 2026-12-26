import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the PictureChoice component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    choice: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyCream,
      borderColor: Colors[theme]?.speakerMia,
      borderRadius: scale(100),
      borderWidth: scale(5),
      justifyContent: 'center'
    },
    picture: {
      height: '74%',
      width: '74%'
    },
    pressed: {
      transform: [{ scale: 0.92 }]
    },
    row: {
      flexDirection: 'row',
      gap: scale(28),
      justifyContent: 'center',
      left: 0,
      position: 'absolute',
      right: 0
    }
  });

export default styleSheet;
