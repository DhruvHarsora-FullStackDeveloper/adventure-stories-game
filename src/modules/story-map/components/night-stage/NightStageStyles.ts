import { StyleSheet } from 'react-native';
import { ApplicationStyles, type ThemeMode } from '../../../../theme';

/**
 * Style function for the NightStage component. Places and sizes come from the screen size, see
 * `NightLayout.ts`.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    layer: {
      ...StyleSheet.absoluteFill,
      height: '100%',
      width: '100%'
    },
    piece: {
      position: 'absolute'
    },
    stage: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden'
    }
  });

export default styleSheet;
