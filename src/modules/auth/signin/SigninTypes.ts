import type { SigninFormPropsType } from './signin-form';
import type { LoginIdentity } from '../../../types';

/**
 * What the sign in route renders: the login step, or the OTP step once `signIn` succeeded.
 * @property {LoginIdentity | null} otpRequest - who the OTP was sent to; null on the login step.
 * @property {() => void} backToLogin - leaves the OTP step (login inputs are kept, as in the source).
 * @property {SigninFormPropsType} form - login step state and handlers.
 */
export interface SigninHookReturnType {
  otpRequest: LoginIdentity | null;
  backToLogin: () => void;
  form: SigninFormPropsType;
}
