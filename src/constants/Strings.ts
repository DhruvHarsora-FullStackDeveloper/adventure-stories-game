import { I18n } from '../translations';
import english from '../translations/en.json';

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

/** Buttons and screen reader labels of the story player. */
const StoryPlayer = freezeStringsObject({
  paused: I18n.t('storyPlayer:paused'),
  btnPlay: I18n.t('storyPlayer:btnPlay'),
  btnContinue: I18n.t('storyPlayer:btnContinue'),
  btnKeepPlaying: I18n.t('storyPlayer:btnKeepPlaying'),
  btnPause: I18n.t('storyPlayer:btnPause'),
  btnRepeat: I18n.t('storyPlayer:btnRepeat'),
  btnRestart: I18n.t('storyPlayer:btnRestart'),
  btnPlayAgain: I18n.t('storyPlayer:btnPlayAgain'),
  btnSoundOn: I18n.t('storyPlayer:btnSoundOn'),
  btnSoundOff: I18n.t('storyPlayer:btnSoundOff'),
  btnShowSubtitles: I18n.t('storyPlayer:btnShowSubtitles'),
  btnHideSubtitles: I18n.t('storyPlayer:btnHideSubtitles'),
  labelNotFound: I18n.t('storyPlayer:labelNotFound'),
  notFoundMark: I18n.t('storyPlayer:notFoundMark'),
  btnHome: I18n.t('storyPlayer:btnHome'),
  labelStillHidden: I18n.t('storyPlayer:labelStillHidden'),
  labelFound: I18n.t('storyPlayer:labelFound'),
  btnHowTo: I18n.t('storyPlayer:btnHowTo'),
  labelClapping: I18n.t('storyPlayer:labelClapping')
});

/**
 * All texts of one group, by id. For long lists that are used by id, such as spoken lines.
 * @param {string} group - The group in the translations.
 * @param {T} texts - The group in English, for its ids.
 * @returns {Record<keyof T, string>} The texts in the current language.
 */
const textsOf = <T extends KeyStringValueMap>(group: string, texts: T): Record<keyof T, string> =>
  Object.freeze(
    Object.fromEntries(Object.keys(texts).map((id) => [id, I18n.t(`${group}:${id}`)]))
  ) as Record<keyof T, string>;

/** The Magical Forest and the titles of its stories. */
const MagicalForest = textsOf('magicalForest', english.magicalForest);

/** Screen reader names of everything that can be tapped in the Magical Forest. */
const MagicalForestLabels = textsOf('magicalForestLabels', english.magicalForestLabels);

/** Names of the badges of the Magical Forest. */
const MagicalForestBadges = textsOf('magicalForestBadges', english.magicalForestBadges);

/** Names of the discoveries in the Magical Forest. */
const MagicalForestFound = textsOf('magicalForestFound', english.magicalForestFound);

/** Everything said in each story, by line id. */
const LostCrystalLines = textsOf('lostCrystalLines', english.lostCrystalLines);
const LittleStarLines = textsOf('littleStarLines', english.littleStarLines);
const SurprisePartyLines = textsOf('surprisePartyLines', english.surprisePartyLines);

/** The start screen. */
const StoryMap = freezeStringsObject({
  btnParents: I18n.t('storyMap:btnParents'),
  btnBadges: I18n.t('storyMap:btnBadges'),
  btnForest: I18n.t('storyMap:btnForest')
});

/** The screen with all badges. The numbers and names are filled in where they are used. */
const Badges = freezeStringsObject({
  title: I18n.t('badges:title'),
  btnBack: I18n.t('badges:btnBack')
});

/** The How to play guide. Each sentence is also spoken. */
const HowToPlay = freezeStringsObject({
  title: I18n.t('howToPlay:title'),
  tap: I18n.t('howToPlay:tap'),
  drag: I18n.t('howToPlay:drag'),
  listen: I18n.t('howToPlay:listen'),
  badges: I18n.t('howToPlay:badges'),
  btnClose: I18n.t('howToPlay:btnClose')
});

/** The parent corner. The gate question is filled in where it is used. */
const Parents = freezeStringsObject({
  title: I18n.t('parents:title'),
  gateTitle: I18n.t('parents:gateTitle'),
  sound: I18n.t('parents:sound'),
  subtitles: I18n.t('parents:subtitles'),
  on: I18n.t('parents:on'),
  off: I18n.t('parents:off'),
  reset: I18n.t('parents:reset'),
  resetConfirm: I18n.t('parents:resetConfirm'),
  btnReset: I18n.t('parents:btnReset'),
  btnCancel: I18n.t('parents:btnCancel'),
  resetDone: I18n.t('parents:resetDone'),
  privacyTitle: I18n.t('parents:privacyTitle'),
  privacy: I18n.t('parents:privacy'),
  btnBack: I18n.t('parents:btnBack')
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
  Profile,
  StoryPlayer,
  MagicalForest,
  MagicalForestLabels,
  MagicalForestBadges,
  MagicalForestFound,
  LostCrystalLines,
  LittleStarLines,
  SurprisePartyLines,
  StoryMap,
  Badges,
  HowToPlay,
  Parents
});
