import { StyleSheet } from 'react-native';
import { Fonts } from '../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../theme';

/**
 * A StyleSheet object that contains all of the parent corner styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the screen styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    button: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storySand,
      borderRadius: scale(16),
      justifyContent: 'center',
      minHeight: scale(48),
      minWidth: scale(96),
      paddingHorizontal: scale(20)
    },
    buttonDanger: {
      backgroundColor: Colors[theme]?.storyDanger
    },
    buttonText: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(18),
      lineHeight: scale(28)
    },
    buttonTextDanger: {
      color: Colors[theme]?.storyCream
    },
    content: {
      alignSelf: 'center',
      gap: scale(14),
      maxWidth: scale(620),
      paddingVertical: scale(18),
      width: '86%'
    },
    floating: {
      position: 'absolute'
    },
    gate: {
      alignItems: 'center',
      flex: 1,
      gap: scale(16),
      justifyContent: 'center'
    },
    heading: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(28),
      lineHeight: scale(42),
      textAlign: 'center'
    },
    line: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(12),
      justifyContent: 'space-between',
      minHeight: scale(48)
    },
    row: {
      flexDirection: 'row',
      gap: scale(12)
    },
    screen: {
      backgroundColor: Colors[theme]?.storyCream,
      flex: 1
    },
    // The iOS switch otherwise sticks to the top of its row.
    switch: {
      alignSelf: 'center'
    },
    text: {
      color: Colors[theme]?.storyInk,
      flexShrink: 1,
      fontFamily: Fonts.story,
      fontSize: scale(18),
      lineHeight: scale(28)
    }
  });

export default styleSheet;
