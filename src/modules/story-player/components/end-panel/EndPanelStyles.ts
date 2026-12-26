import { StyleSheet } from 'react-native';
import { Fonts } from '../../../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the EndPanel component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    badge: {
      height: scale(62),
      width: scale(62)
    },
    badges: {
      alignItems: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: scale(6),
      justifyContent: 'center',
      // Two rows of five.
      maxWidth: scale(340)
    },
    card: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyCream,
      borderColor: Colors[theme]?.storySand,
      borderRadius: scale(40),
      borderWidth: scale(5),
      gap: scale(8),
      paddingHorizontal: scale(34),
      paddingVertical: scale(14)
    },
    discovery: {
      height: scale(64),
      width: scale(64)
    },
    end: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center'
    },
    medal: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.medal,
      borderRadius: scale(42),
      flex: 1,
      justifyContent: 'center'
    },
    medalEmpty: {
      backgroundColor: Colors[theme]?.transparent,
      borderColor: Colors[theme]?.medalOutline,
      borderStyle: 'dashed',
      borderWidth: scale(4)
    },
    picture: {
      height: scale(46),
      width: scale(46)
    },
    question: {
      color: Colors[theme]?.medalQuestion,
      fontFamily: Fonts.story,
      fontSize: scale(28),
      lineHeight: scale(42)
    },
    row: {
      flexDirection: 'row',
      gap: scale(22)
    },
    star: {
      bottom: -scale(8),
      height: scale(32),
      position: 'absolute',
      right: -scale(8),
      width: scale(32)
    }
  });

export default styleSheet;
