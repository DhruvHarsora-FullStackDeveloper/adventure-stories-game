import type { LoginIdentity } from '../../../../types';
import type { TextInput, TextInputKeyPressEvent } from 'react-native';

/**
 * Props of the OTP step.
 * @property {LoginIdentity} identity - who the OTP was sent to (signIn payload).
 * @property {() => void} onBack - returns to the login step.
 */
export interface OtpFormPropsType {
  identity: LoginIdentity;
  onBack: () => void;
}

/**
 * OTP step state and handlers (from `useOtpForm`).
 * @property {string[]} otp - one digit per box.
 * @property {boolean} loading - verifyOtp in progress.
 * @property {boolean} isResendDisabled - resend timer still running or resend in progress.
 * @property {string} resendLabel - "Resend OTP", "Resend OTP in m:ss" or "Resending OTP...".
 */
export interface OtpFormHookReturnType {
  otp: string[];
  inputRefs: React.RefObject<(React.ComponentRef<typeof TextInput> | null)[]>;
  loading: boolean;
  isResendDisabled: boolean;
  resendLabel: string;
  onChangeText: (text: string, index: number) => void;
  onKeyPress: (event: TextInputKeyPressEvent, index: number) => void;
  onVerify: () => void;
  onResend: () => void;
}
