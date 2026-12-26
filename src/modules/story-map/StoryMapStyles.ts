import { StyleSheet } from 'react-native';
import { Fonts } from '../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../theme';

/**
 * A StyleSheet object that contains all of the start screen styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the screen styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    buttons: {
      flexDirection: 'row',
      gap: scale(10)
    },
    center: {
      alignItems: 'center',
      flex: 1,
      gap: scale(10),
      justifyContent: 'center'
    },
    floating: {
      position: 'absolute'
    },
    screen: {
      backgroundColor: Colors[theme]?.storyBackdrop,
      flex: 1
    },
    worldTitle: {
      color: Colors[theme]?.storyCream,
      fontFamily: Fonts.story,
      fontSize: scale(40),
      lineHeight: scale(58),
      textShadowColor: Colors[theme]?.storyInk,
      textShadowOffset: { height: scale(2), width: 0 },
      textShadowRadius: scale(8)
    },
    // Dark letters for a scene with a bright sky.
    worldTitleDark: {
      color: Colors[theme]?.storyInk,
      textShadowColor: Colors[theme]?.storyCream
    }
  });

export default styleSheet;
