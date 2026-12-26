import { StyleSheet } from 'react-native';
import { Fonts } from '../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../theme';

/**
 * A StyleSheet object that contains all of the badge screen styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the screen styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    // Five in a row, so each story has two rows.
    badge: {
      alignItems: 'center',
      width: '20%'
    },
    badges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: scale(10)
    },
    bar: {
      backgroundColor: Colors[theme]?.storyShade,
      borderRadius: scale(7),
      height: scale(14),
      overflow: 'hidden',
      width: scale(220)
    },
    barFill: {
      backgroundColor: Colors[theme]?.speakerMia,
      borderRadius: scale(7),
      height: '100%'
    },
    content: {
      gap: scale(14),
      paddingTop: scale(12)
    },
    earned: {
      color: Colors[theme]?.storyCream,
      fontFamily: Fonts.story,
      fontSize: scale(18),
      lineHeight: scale(27)
    },
    group: {
      backgroundColor: Colors[theme]?.storyCream,
      borderColor: Colors[theme]?.storySand,
      borderRadius: scale(28),
      borderWidth: scale(4),
      padding: scale(14)
    },
    groupHeader: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(6),
      marginBottom: scale(8)
    },
    groupTitle: {
      color: Colors[theme]?.storyInk,
      flex: 1,
      fontFamily: Fonts.story,
      fontSize: scale(22),
      lineHeight: scale(33)
    },
    header: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(16)
    },
    pending: {
      color: Colors[theme]?.storySand,
      fontFamily: Fonts.story,
      fontSize: scale(18),
      lineHeight: scale(27)
    },
    picture: {
      height: '100%',
      width: '100%'
    },
    pictureWaiting: {
      opacity: 0.32
    },
    plate: {
      height: scale(82),
      width: scale(82)
    },
    // The one to play next.
    plateNext: {
      borderColor: Colors[theme]?.speakerMia
    },
    plateWaiting: {
      borderColor: Colors[theme]?.medalOutline,
      borderRadius: scale(41),
      borderStyle: 'dashed',
      borderWidth: scale(3),
      padding: scale(4)
    },
    pressed: {
      transform: [{ scale: 0.92 }]
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between'
    },
    score: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(20),
      lineHeight: scale(30)
    },
    screen: {
      backgroundColor: Colors[theme]?.storyBackdrop,
      flex: 1
    },
    star: {
      height: scale(28),
      width: scale(28)
    },
    title: {
      color: Colors[theme]?.storyCream,
      flex: 1,
      fontFamily: Fonts.story,
      fontSize: scale(32),
      lineHeight: scale(48)
    },
    totals: {
      gap: scale(4)
    }
  });

export default styleSheet;
