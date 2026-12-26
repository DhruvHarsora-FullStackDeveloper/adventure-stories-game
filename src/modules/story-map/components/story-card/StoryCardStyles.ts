import { StyleSheet } from 'react-native';
import { Fonts } from '../../../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * Style function for the StoryCard component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    bar: {
      backgroundColor: Colors[theme]?.storySand,
      borderRadius: scale(5),
      flex: 1,
      height: scale(10),
      overflow: 'hidden'
    },
    barFill: {
      backgroundColor: Colors[theme]?.speakerMia,
      borderRadius: scale(5),
      height: '100%'
    },
    card: {
      backgroundColor: Colors[theme]?.storyCream,
      borderColor: Colors[theme]?.storySand,
      borderRadius: scale(24),
      borderWidth: scale(4),
      padding: scale(6)
    },
    cover: {
      aspectRatio: 1.6,
      borderRadius: scale(16),
      height: undefined,
      width: '100%'
    },
    pressed: {
      transform: [{ scale: 0.95 }]
    },
    progress: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(6),
      paddingHorizontal: scale(6)
    },
    score: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(15),
      lineHeight: scale(23)
    },
    star: {
      height: scale(20),
      width: scale(20)
    },
    title: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(18),
      lineHeight: scale(28),
      paddingHorizontal: scale(6),
      textAlign: 'center'
    }
  });

export default styleSheet;
