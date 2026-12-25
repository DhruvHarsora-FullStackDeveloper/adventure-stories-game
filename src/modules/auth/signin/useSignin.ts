import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { AuthConst, Strings } from '../../../constants';
import { AuthActions, AuthSelectors, useAppDispatch, useAppSelector } from '../../../redux';
import { getDefaultCountry, isAbortError, isOffline, showMessage } from './SigninUtils';
import type { SigninHookReturnType } from './SigninTypes';
import type { APIDispatch } from '../../../configs';
import type { CountryOption, ErrorResponse, LoginIdentity, OtpResponse } from '../../../types';

/**
 * Login step logic (source `Login.js`): email OR phone with a country picker and per-country
 * phone validation, then POST signIn and move to the OTP step.
 * @returns {SigninHookReturnType} the current step and the login form props
 */
export default function useSignin(): SigninHookReturnType {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(AuthSelectors.getLoading);
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(getDefaultCountry);
  const [isCountryDropdownVisible, setIsCountryDropdownVisible] = useState<boolean>(false);
  const [otpRequest, setOtpRequest] = useState<LoginIdentity | null>(null);
  const signInRef = useRef<APIDispatch<OtpResponse> | null>(null);

  const onPhoneChange = useCallback((text: string) => {
    setIsCountryDropdownVisible(false);
    setPhone(text.replace(/[^0-9]/g, ''));
    setEmail('');
  }, []);

  const onEmailChange = useCallback((text: string) => {
    setIsCountryDropdownVisible(false);
    setPhone('');
    setEmail(text.replace(/\s+/g, ''));
  }, []);

  const onToggleCountryDropdown = useCallback(() => {
    setIsCountryDropdownVisible((previous) => !previous);
  }, []);

  const onCloseCountryDropdown = useCallback(() => {
    setIsCountryDropdownVisible(false);
  }, []);

  const onSelectCountry = useCallback((country: CountryOption) => {
    setPhone('');
    setSelectedCountry(country);
    setIsCountryDropdownVisible(false);
  }, []);

  const validateInputs = useCallback((): boolean => {
    const phoneRegex = new RegExp(`^[0-9]{${selectedCountry.digits}}$`);
    if (!phone && !email) {
      showMessage(Strings.Auth.error, Strings.Auth.errPhoneOrEmail);
      return false;
    }
    if (phone && !phoneRegex.test(phone)) {
      showMessage(Strings.Auth.error, selectedCountry.phoneError);
      return false;
    }
    if (email && !AuthConst.emailRegex.test(email)) {
      showMessage(Strings.Auth.error, Strings.Auth.errValidEmail);
      return false;
    }
    return true;
  }, [email, phone, selectedCountry]);

  /** Source `useErrorLogger` (POST v1/errors, best effort). */
  const logError = useCallback(
    (error?: string) => {
      dispatch(
        AuthActions.logError({
          data: {
            screen_name: AuthConst.errorLogContext,
            endpoint: AuthConst.errorLogContext,
            error,
            coach_id: '',
            teacher_id: '',
            observation_id: ''
          },
          shouldShowToast: false
        })
      );
    },
    [dispatch]
  );

  /** Source per-status handling of a failed signIn response. */
  const handleSignInError = useCallback(
    ({ status, errorMessage }: ErrorResponse) => {
      switch (status) {
        case 400:
          showMessage(Strings.Auth.error, errorMessage);
          logError(errorMessage);
          break;
        case 401:
          showMessage(Strings.Auth.error, errorMessage);
          break;
        case 403:
        case 404:
          console.error('Sign in failed with status', status);
          break;
        case 500:
          showMessage(Strings.Auth.error, Strings.Auth.errCheckInternet);
          break;
        default:
          logError(errorMessage);
          showMessage(Strings.Auth.error, Strings.Auth.errSomethingWentWrong);
      }
    },
    [logError]
  );

  const onLogin = useCallback(async () => {
    if (!validateInputs()) return;
    if (await isOffline()) return;

    const identity: LoginIdentity = phone
      ? { phone, country_code: selectedCountry.code, type: 'phone' }
      : { email, type: 'email' };
    try {
      signInRef.current = dispatch(AuthActions.signIn({ data: identity, shouldShowToast: false }));
      const response = await signInRef.current.unwrap();
      showMessage(Strings.Auth.success, response?.message);
      setOtpRequest(identity);
    } catch (error) {
      if (!isAbortError(error)) handleSignInError(error as ErrorResponse);
    }
  }, [dispatch, email, handleSignInError, phone, selectedCountry.code, validateInputs]);

  const backToLogin = useCallback(() => setOtpRequest(null), []);

  // Android hardware back on the OTP step returns to the login step (source popped the Otp screen).
  useEffect(() => {
    if (!otpRequest) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      backToLogin();
      return true;
    });
    return () => subscription.remove();
  }, [backToLogin, otpRequest]);

  useEffect(() => () => signInRef.current?.abort(), []);

  return {
    otpRequest,
    backToLogin,
    form: {
      phone,
      email,
      selectedCountry,
      isCountryDropdownVisible,
      loading,
      onPhoneChange,
      onEmailChange,
      onToggleCountryDropdown,
      onCloseCountryDropdown,
      onSelectCountry,
      onLogin
    }
  };
}
