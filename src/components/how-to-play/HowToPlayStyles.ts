import { StyleSheet } from 'react-native';
import { Fonts } from '../../assets';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../theme';

/**
 * Style function for the HowToPlay component.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    card: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyCream,
      borderColor: Colors[theme]?.storySand,
      borderRadius: scale(26),
      borderWidth: scale(5),
      paddingHorizontal: scale(8),
      paddingVertical: scale(8),
      width: scale(148)
    },
    cardCurrent: {
      borderColor: Colors[theme]?.speakerMia,
      transform: [{ scale: 1.05 }]
    },
    cards: {
      flexDirection: 'row',
      gap: scale(14)
    },
    cover: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      backgroundColor: Colors[theme]?.storyVeil,
      gap: scale(10),
      justifyContent: 'center'
    },
    hand: {
      height: scale(48),
      left: '50%',
      position: 'absolute',
      top: '50%',
      width: scale(48)
    },
    hole: {
      height: scale(50),
      position: 'absolute',
      right: scale(4),
      top: scale(6),
      width: scale(50)
    },
    label: {
      color: Colors[theme]?.storyInk,
      fontFamily: Fonts.story,
      fontSize: scale(16),
      lineHeight: scale(22),
      minHeight: scale(66),
      textAlign: 'center'
    },
    picture: {
      height: scale(76),
      width: scale(76)
    },
    shape: {
      bottom: scale(22),
      height: scale(50),
      left: scale(4),
      position: 'absolute',
      width: scale(50)
    },
    stage: {
      alignItems: 'center',
      height: scale(100),
      justifyContent: 'center',
      width: '100%'
    },
    title: {
      color: Colors[theme]?.storyCream,
      fontFamily: Fonts.story,
      fontSize: scale(32),
      lineHeight: scale(48)
    }
  });

export default styleSheet;
