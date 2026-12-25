import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../theme';

/**
 * A StyleSheet object that contains all of the sign in screen styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the sign in screen styles.
 */
const styles = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    cardContainer: {
      backgroundColor: Colors[theme]?.white,
      borderTopLeftRadius: scale(32),
      borderTopRightRadius: scale(32),
      flex: 1,
      paddingBottom: scale(24),
      paddingHorizontal: scale(24),
      paddingTop: scale(40)
    },
    container: {
      backgroundColor: Colors[theme]?.cerulean,
      flexGrow: 1
    },
    headerSection: {
      backgroundColor: Colors[theme]?.cerulean,
      paddingHorizontal: scale(24),
      paddingVertical: scale(40)
    },
    headerSubtitle: {
      color: Colors[theme]?.onBrand,
      fontSize: scale(16),
      fontWeight: '600',
      lineHeight: scale(22)
    },
    headerTitle: {
      color: Colors[theme]?.onBrand,
      fontSize: scale(32),
      fontWeight: '700',
      lineHeight: scale(36),
      marginBottom: scale(8)
    },
    screen: {
      backgroundColor: Colors[theme]?.cerulean,
      flex: 1
    },
    serverEnvLabel: {
      color: Colors[theme]?.onBrand,
      fontSize: scale(14),
      fontWeight: '600',
      marginRight: scale(8)
    },
    serverEnvPill: {
      borderColor: Colors[theme]?.onBrand,
      borderRadius: scale(16),
      borderWidth: 1,
      justifyContent: 'center',
      marginRight: scale(8),
      minHeight: scale(32),
      paddingHorizontal: scale(16)
    },
    serverEnvPillSelected: {
      backgroundColor: Colors[theme]?.onBrand
    },
    serverEnvRow: {
      alignItems: 'center',
      flexDirection: 'row',
      marginBottom: scale(24)
    },
    serverEnvText: {
      color: Colors[theme]?.onBrand,
      fontSize: scale(14),
      fontWeight: '600'
    },
    serverEnvTextSelected: {
      color: Colors[theme]?.cerulean
    }
  });

export default styles;
