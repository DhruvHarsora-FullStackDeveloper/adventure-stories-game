import { I18n } from '../translations';

/**
 * An object that represents a mapping of keys to string values.
 * @interface
 */
interface KeyStringValueMap {
  [key: string]: string;
}

/**
 * Freezes an object conforming to the KeyStringValueMap interface.
 * @function
 * @param {T} strings - The object to be frozen.
 * @returns {T} The frozen object.
 */
const freezeStringsObject = <T extends KeyStringValueMap>(strings: T): T => Object.freeze(strings);

/**
 * An object that contains all of the possible error messages that can be returned by the API.
 * @readonly
 * @enum {string}
 */
const APIError = freezeStringsObject({
  somethingWentWrong: I18n.t('apiError:somethingWentWrong'),
  networkError: I18n.t('apiError:networkError'),
  serverError: I18n.t('apiError:serverError'),
  timeoutError: I18n.t('apiError:timeoutError'),
  clientError: I18n.t('apiError:clientError'),
  cancelError: I18n.t('apiError:cancelError'),
  connectionError: I18n.t('apiError:connectionError'),
  unexpectedError: I18n.t('apiError:unexpectedError'),
  cancelSagaError: I18n.t('apiError:cancelSagaError'),
  error: I18n.t('apiError:error'),
  permissionIsUnavailable: I18n.t('apiError:permissionIsUnavailable'),
  permissionTypeIsUndefined: I18n.t('apiError:permissionTypeIsUndefined')
});

/**
 * A collection of error messages for the Yup validation schema.
 * @type {Object}
 */
const YupError = freezeStringsObject({
  requireNameError: I18n.t('yupError:requireNameError'),
  requireEmailError: I18n.t('yupError:requireEmailError'),
  invalidEmailError: I18n.t('yupError:invalidEmailError'),
  requirePasswordError: I18n.t('yupError:requirePasswordError'),
  lengthPasswordError: I18n.t('yupError:lengthPasswordError'),
  lowercasePasswordError: I18n.t('yupError:lowercasePasswordError'),
  uppercasePasswordError: I18n.t('yupError:uppercasePasswordError'),
  specialPasswordError: I18n.t('yupError:specialPasswordError'),
  digitPasswordError: I18n.t('yupError:digitPasswordError')
});

const Home = freezeStringsObject({
  homeScreenTitle: I18n.t('home:title'),
  details: I18n.t('home:details'),
  signIn: I18n.t('home:signIn'),
  lightTheme: I18n.t('home:lightTheme'),
  darkTheme: I18n.t('home:darkTheme')
});

const Details = freezeStringsObject({
  detailsScreenTitle: I18n.t('details:title')
});

const Auth = freezeStringsObject({
  hintName: I18n.t('auth:hintName'),
  hintEmail: I18n.t('auth:hintEmail'),
  hintPassword: I18n.t('auth:hintPassword'),
  btnSignUp: I18n.t('auth:btnSignUp'),
  signUpTitle: I18n.t('auth:signUpTitle'),
  signUpSubtitle: I18n.t('auth:signUpSubtitle'),
  hasAccountLabel: I18n.t('auth:hasAccountLabel'),
  signInAction: I18n.t('auth:signInAction'),
  loginTitle: I18n.t('auth:loginTitle'),
  serverEnv: I18n.t('auth:serverEnv'),
  serverEnvDev: I18n.t('auth:serverEnvDev'),
  serverEnvUat: I18n.t('auth:serverEnvUat'),
  loginSubtitle: I18n.t('auth:loginSubtitle'),
  labelMobileNumber: I18n.t('auth:labelMobileNumber'),
  hintMobileNumber: I18n.t('auth:hintMobileNumber'),
  or: I18n.t('auth:or'),
  labelEmailAddress: I18n.t('auth:labelEmailAddress'),
  hintEmailAddress: I18n.t('auth:hintEmailAddress'),
  btnLogin: I18n.t('auth:btnLogin'),
  otpTitle: I18n.t('auth:otpTitle'),
  otpSubtitle: I18n.t('auth:otpSubtitle'),
  btnVerify: I18n.t('auth:btnVerify'),
  didNotReceiveCode: I18n.t('auth:didNotReceiveCode'),
  resendingOtp: I18n.t('auth:resendingOtp'),
  resendOtp: I18n.t('auth:resendOtp'),
  backToLogin: I18n.t('auth:backToLogin'),
  success: I18n.t('auth:success'),
  error: I18n.t('auth:error'),
  errPhoneOrEmail: I18n.t('auth:errPhoneOrEmail'),
  errValidEmail: I18n.t('auth:errValidEmail'),
  errValid10DigitPhone: I18n.t('auth:errValid10DigitPhone'),
  errValid9DigitPhone: I18n.t('auth:errValid9DigitPhone'),
  errCheckInternet: I18n.t('auth:errCheckInternet'),
  errSomethingWentWrong: I18n.t('auth:errSomethingWentWrong'),
  errSomethingWentWrongTryAgain: I18n.t('auth:errSomethingWentWrongTryAgain'),
  errNoInternet: I18n.t('auth:errNoInternet'),
  errValidOtp: I18n.t('auth:errValidOtp'),
  errInvalidOtp: I18n.t('auth:errInvalidOtp'),
  msgOtpVerified: I18n.t('auth:msgOtpVerified'),
  msgOtpResent: I18n.t('auth:msgOtpResent')
});

const Profile = freezeStringsObject({
  title: I18n.t('profile:title'),
  btnLogout: I18n.t('profile:btnLogout')
});

/**
 * Exporting all the strings in one object..
 * Separate string object like Home, Details & Auth etc...
 * base on your modules dir structure
 * @type {Object.<string, Record<string, string>>}
 */
export default Object.freeze({
  APIError,
  YupError,
  Home,
  Details,
  Auth,
  Profile
});
