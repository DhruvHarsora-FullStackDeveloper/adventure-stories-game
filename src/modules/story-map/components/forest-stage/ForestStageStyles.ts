import { StyleSheet } from 'react-native';
import { ApplicationStyles, type ThemeMode } from '../../../../theme';

/**
 * Style function for the ForestStage component and its pieces. Places and sizes come from the
 * screen size, see `StageLayout.ts`.
 * @param {ThemeMode} theme - Current theme mode.
 * @returns {StyleSheet} The styles.
 */
const styleSheet = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    // Balloons hold on to the ground by their strings.
    footed: {
      transformOrigin: 'bottom'
    },
    layer: {
      ...StyleSheet.absoluteFill,
      height: '100%',
      width: '100%'
    },
    // Lanterns swing from their hook.
    lantern: {
      position: 'absolute',
      transformOrigin: 'top'
    },
    piece: {
      position: 'absolute'
    },
    stage: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden'
    },
    // Trees bend from the foot of the trunk.
    tree: {
      height: '100%',
      transformOrigin: 'bottom',
      width: '100%'
    }
  });

export default styleSheet;
