import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * A StyleSheet object that contains all of the sign in form styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the sign in form styles.
 */
const styles = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    countryCodeText: {
      color: Colors[theme]?.black,
      fontSize: scale(16),
      fontWeight: '600',
      lineHeight: scale(22)
    },
    countrySection: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: scale(4)
    },
    divider: {
      backgroundColor: Colors[theme]?.charcoalTranslucent,
      height: 1,
      marginHorizontal: scale(12)
    },
    emailIcon: {
      height: scale(16),
      width: scale(16)
    },
    flagImage: {
      height: scale(16),
      width: scale(24)
    },
    inputContainer: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.white,
      borderColor: Colors[theme]?.alexis,
      borderRadius: scale(6),
      borderWidth: 1,
      flexDirection: 'row',
      paddingHorizontal: scale(12),
      paddingVertical: scale(10)
    },
    inputLabel: {
      color: Colors[theme]?.black,
      fontSize: scale(14),
      fontWeight: '600',
      lineHeight: scale(18),
      marginBottom: scale(4)
    },
    loginButton: {
      backgroundColor: Colors[theme]?.cerulean,
      borderColor: Colors[theme]?.cerulean,
      borderRadius: scale(6),
      height: scale(44),
      marginTop: scale(24)
    },
    menu: {
      backgroundColor: Colors[theme]?.white,
      borderColor: Colors[theme]?.borderGray,
      borderRadius: scale(6),
      borderWidth: 1,
      marginTop: scale(4),
      overflow: 'hidden'
    },
    option: {
      alignItems: 'center',
      backgroundColor: Colors[theme]?.white,
      flexDirection: 'row',
      gap: scale(8),
      paddingHorizontal: scale(12),
      paddingVertical: scale(10)
    },
    optionText: {
      color: Colors[theme]?.black,
      fontSize: scale(16),
      fontWeight: '600',
      lineHeight: scale(22)
    },
    orContainer: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      marginVertical: scale(16)
    },
    orLine: {
      backgroundColor: Colors[theme]?.charcoalTranslucent,
      flex: 1,
      height: 1
    },
    orText: {
      color: Colors[theme]?.shuttleGray,
      fontSize: scale(14),
      fontWeight: '600',
      lineHeight: scale(22),
      marginHorizontal: scale(8)
    },
    textInput: {
      color: Colors[theme]?.black,
      flex: 1,
      fontSize: scale(16),
      lineHeight: scale(22),
      paddingLeft: scale(8),
      paddingVertical: 0
    }
  });

export default styles;
