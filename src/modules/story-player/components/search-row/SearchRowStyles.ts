import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the SearchRow component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    item: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyShade,
      borderColor: Colors[theme]?.storySand,
      borderRadius: scale(32),
      borderStyle: 'dashed',
      borderWidth: scale(3),
      height: scale(64),
      justifyContent: 'center',
      width: scale(64)
    },
    fill: {
      height: '100%',
      width: '100%'
    },
    itemFound: {
      backgroundColor: Colors[theme]?.storyCream,
      borderStyle: 'solid'
    },
    picture: {
      height: '78%',
      width: '78%'
    },
    row: {
      flexDirection: 'row',
      gap: scale(14),
      justifyContent: 'center',
      left: 0,
      position: 'absolute',
      right: 0
    },
    waiting: {
      opacity: 0.28
    }
  });

export default styleSheet;
