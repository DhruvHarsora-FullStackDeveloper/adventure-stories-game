import { StyleSheet } from 'react-native';
import { Fonts } from '../../../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the Subtitle component. The speaker styles set the edge color.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    bubble: {
      backgroundColor: Colors[theme]?.storyCream,
      borderRadius: scale(22),
      borderWidth: scale(3),
      paddingHorizontal: scale(20),
      paddingVertical: scale(5)
    },
    mia: {
      borderColor: Colors[theme]?.speakerMia
    },
    narrator: {
      borderColor: Colors[theme]?.speakerNarrator
    },
    oliver: {
      borderColor: Colors[theme]?.speakerOliver
    },
    owl: {
      borderColor: Colors[theme]?.speakerOwl
    },
    pip: {
      borderColor: Colors[theme]?.speakerPip
    },
    row: {
      alignItems: 'center',
      position: 'absolute'
    },
    text: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(20),
      lineHeight: scale(31),
      textAlign: 'center'
    },
    tilly: {
      borderColor: Colors[theme]?.speakerTilly
    },
    twinkle: {
      borderColor: Colors[theme]?.speakerTwinkle
    }
  });

export default styleSheet;
