import { StyleSheet } from 'react-native';
import { ApplicationStyles, Colors, scale, type ThemeMode } from '../../../../theme';

/**
 * A StyleSheet object that contains all of the OTP form styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the OTP form styles.
 */
const styles = (theme: ThemeMode) =>
  StyleSheet.create({
    ...ApplicationStyles(theme),
    backButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: scale(8)
    },
    backButtonText: {
      color: Colors[theme]?.cerulean,
      fontSize: scale(14),
      fontWeight: '600',
      lineHeight: scale(20)
    },
    otpInput: {
      backgroundColor: Colors[theme]?.white,
      borderColor: Colors[theme]?.alexis,
      borderRadius: scale(12),
      borderWidth: 1,
      color: Colors[theme]?.black,
      flex: 1,
      fontSize: scale(16),
      fontWeight: '600',
      lineHeight: scale(22),
      paddingVertical: scale(21),
      textAlign: 'center'
    },
    otpInputContainer: {
      flexDirection: 'row',
      gap: scale(8),
      justifyContent: 'space-between',
      marginBottom: scale(40)
    },
    otpInputFilled: {
      backgroundColor: Colors[theme]?.lightSteelBlue,
      borderColor: Colors[theme]?.cerulean
    },
    resendContainer: {
      alignItems: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: scale(4),
      justifyContent: 'center',
      marginBottom: scale(24)
    },
    resendLink: {
      color: Colors[theme]?.cerulean,
      fontSize: scale(14),
      fontWeight: '600',
      lineHeight: scale(18)
    },
    resendLinkDisabled: {
      color: Colors[theme]?.shuttleGray
    },
    resendText: {
      color: Colors[theme]?.shuttleGray,
      fontSize: scale(14),
      fontWeight: '600',
      lineHeight: scale(18)
    },
    verifyButton: {
      backgroundColor: Colors[theme]?.cerulean,
      borderColor: Colors[theme]?.cerulean,
      borderRadius: scale(6),
      height: scale(44),
      marginBottom: scale(16)
    }
  });

export default styles;
