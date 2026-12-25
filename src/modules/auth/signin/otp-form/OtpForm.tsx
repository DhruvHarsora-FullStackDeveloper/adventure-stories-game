import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { CustomButton } from '../../../../components';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import styleSheet from './OtpFormStyles';
import useOtpForm from './useOtpForm';
import type { OtpFormPropsType } from './OtpFormTypes';

/**
 * The OTP step: OTP boxes, Verify, resend with timer and back to login.
 * @param {OtpFormPropsType} props - who the OTP was sent to and the back handler.
 * @returns {React.ReactElement} The OTP form.
 */
export default function OtpForm({ identity, onBack }: OtpFormPropsType): React.ReactElement {
  const { styles } = useTheme(styleSheet);
  const {
    otp,
    inputRefs,
    loading,
    isResendDisabled,
    resendLabel,
    onChangeText,
    onKeyPress,
    onVerify,
    onResend
  } = useOtpForm(identity);

  return (
    <View>
      <View style={styles.otpInputContainer}>
        {otp.map((value, index) => (
          <TextInput
            // eslint-disable-next-line react/no-array-index-key -- fixed-length OTP boxes
            key={index}
            ref={(ref) => {
              inputRefs.current[index] = ref;
            }}
            style={[styles.otpInput, value !== '' && styles.otpInputFilled]}
            value={value}
            keyboardType="number-pad"
            maxLength={1}
            editable={!loading}
            accessibilityLabel={`${Strings.Auth.otpSubtitle} ${index + 1}`}
            testID={`otp-input-${index}`}
            onChangeText={(text) => onChangeText(text, index)}
            onKeyPress={(event) => onKeyPress(event, index)}
          />
        ))}
      </View>

      <CustomButton
        title={Strings.Auth.btnVerify}
        loading={loading}
        style={styles.verifyButton}
        accessibilityLabel={Strings.Auth.btnVerify}
        testID="otp-verify-button"
        onPress={onVerify}
      />

      <View style={styles.resendContainer}>
        <Text style={styles.resendText}>{Strings.Auth.didNotReceiveCode}</Text>
        <Pressable
          disabled={isResendDisabled}
          accessibilityRole="button"
          accessibilityLabel={resendLabel}
          accessibilityState={{ disabled: isResendDisabled }}
          testID="otp-resend-button"
          onPress={onResend}
        >
          <Text style={[styles.resendLink, isResendDisabled && styles.resendLinkDisabled]}>
            {resendLabel}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel={Strings.Auth.backToLogin}
        testID="otp-back-button"
        onPress={onBack}
      >
        <Text style={styles.backButtonText}>{Strings.Auth.backToLogin}</Text>
      </Pressable>
    </View>
  );
}
