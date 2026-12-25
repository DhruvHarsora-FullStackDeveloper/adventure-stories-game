import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthConst, Strings } from '../../../../constants';
import { AuthActions, useAppDispatch } from '../../../../redux';
import { I18n } from '../../../../translations';
import { isAbortError, isOffline, showMessage } from '../SigninUtils';
import type { OtpFormHookReturnType } from './OtpFormTypes';
import type { APIDispatch } from '../../../../configs';
import type {
  ErrorResponse,
  LoginIdentity,
  OtpResponse,
  VerifyOtpResponse
} from '../../../../types';
import type { TextInput, TextInputKeyPressEvent } from 'react-native';

/**
 * A blank OTP, one empty string per box.
 * @returns {string[]} empty digits
 */
const emptyOtp = (): string[] => Array<string>(AuthConst.otpLength).fill('');

/**
 * Source OTP error handling: 400 shows the backend message, anything else a generic one.
 * @param {unknown} error - unwrap rejection
 */
const showOtpError = (error: unknown): void => {
  if (isAbortError(error)) return;
  const { status, errorMessage } = error as ErrorResponse;
  showMessage(
    Strings.Auth.error,
    status === 400
      ? errorMessage || Strings.Auth.errInvalidOtp
      : Strings.Auth.errSomethingWentWrongTryAgain
  );
};

/**
 * OTP step logic (source `Otp.js`): OTP boxes, verify, resend with a 90s timer.
 * On success the login is saved to MMKV `userLoginData` and redux, which opens the protected home.
 * @param {LoginIdentity} identity - who the OTP was sent to
 * @returns {OtpFormHookReturnType} OTP state and handlers
 */
export default function useOtpForm(identity: LoginIdentity): OtpFormHookReturnType {
  const dispatch = useAppDispatch();
  const [otp, setOtp] = useState<string[]>(emptyOtp);
  const [timer, setTimer] = useState<number>(AuthConst.resendOtpSeconds);
  const [loading, setLoading] = useState<boolean>(false);
  const [isResendLoading, setIsResendLoading] = useState<boolean>(false);
  const inputRefs = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);
  const verifyRef = useRef<APIDispatch<VerifyOtpResponse> | null>(null);
  const resendRef = useRef<APIDispatch<OtpResponse> | null>(null);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const countdown = setTimeout(() => setTimer((previous) => previous - 1), 1000);
    return () => clearTimeout(countdown);
  }, [timer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
    return () => {
      verifyRef.current?.abort();
      resendRef.current?.abort();
    };
  }, []);

  const onChangeText = useCallback(
    (text: string, index: number) => {
      const cleanedText = text.replace(/[^0-9]/g, '');
      const newOtp = [...otp];
      newOtp[index] = cleanedText;
      setOtp(newOtp);
      if (cleanedText && index < AuthConst.otpLength - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp]
  );

  const onKeyPress = useCallback(
    (event: TextInputKeyPressEvent, index: number) => {
      if (event.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      }
    },
    [otp]
  );

  const onVerify = useCallback(async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== AuthConst.otpLength) {
      showMessage(Strings.Auth.error, Strings.Auth.errValidOtp);
      return;
    }
    if (await isOffline()) return;

    setLoading(true);
    try {
      verifyRef.current = dispatch(
        AuthActions.verifyOtp({ data: { otp: otpValue, ...identity }, shouldShowToast: false })
      );
      const response = await verifyRef.current.unwrap();
      showMessage(Strings.Auth.success, response?.message || Strings.Auth.msgOtpVerified);
      dispatch(AuthActions.login(response?.data ?? {}));
    } catch (error) {
      showOtpError(error);
    } finally {
      setLoading(false);
    }
  }, [dispatch, identity, otp]);

  const onResend = useCallback(async () => {
    if (await isOffline()) return;

    setIsResendLoading(true);
    try {
      resendRef.current = dispatch(
        AuthActions.resendOtp({ data: identity, shouldShowToast: false })
      );
      const response = await resendRef.current.unwrap();
      showMessage(Strings.Auth.success, response?.message || Strings.Auth.msgOtpResent);
      setOtp(emptyOtp());
      setTimer(AuthConst.resendOtpSeconds);
      inputRefs.current[0]?.focus();
    } catch (error) {
      showOtpError(error);
    } finally {
      setIsResendLoading(false);
    }
  }, [dispatch, identity]);

  const formattedTimer = `${Math.floor(timer / 60)}:${(timer % 60).toString().padStart(2, '0')}`;
  const isTimerRunning = timer > 0;
  let resendLabel: string = Strings.Auth.resendOtp;
  if (isResendLoading) resendLabel = Strings.Auth.resendingOtp;
  else if (isTimerRunning) resendLabel = I18n.t('auth:resendOtpIn', { time: formattedTimer });

  return {
    otp,
    inputRefs,
    loading,
    isResendDisabled: isTimerRunning || isResendLoading,
    resendLabel,
    onChangeText,
    onKeyPress,
    onVerify,
    onResend
  };
}
