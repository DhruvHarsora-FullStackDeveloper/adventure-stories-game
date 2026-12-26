/**
 * A collection of colors used in the theme.
 * @type {Object}
 */

// Define the keys for theme colors
type Keys =
  | 'primary'
  | 'secondary'
  | 'gray'
  | 'error'
  | 'pink'
  | 'orange'
  | 'lightBlue'
  | 'red'
  | 'darkBlue'
  | 'transparent'
  | 'green'
  | 'cerulean'
  | 'alexis'
  | 'shuttleGray'
  | 'lightSteelBlue'
  | 'borderGray'
  | 'charcoalTranslucent'
  | 'onBrand'
  | 'storyBackdrop'
  | 'storyCream'
  | 'storySand'
  | 'storyInk'
  | 'storyShade'
  | 'speakerNarrator'
  | 'speakerMia'
  | 'speakerOliver'
  | 'speakerTilly'
  | 'medal'
  | 'medalOutline'
  | 'medalQuestion'
  | 'glowCore'
  | 'glowMiddle'
  | 'glowEdge'
  | 'flickerCore'
  | 'flickerMiddle'
  | 'flickerEdge'
  | 'moteCore'
  | 'moteEdge'
  | 'ripple'
  | 'rippleSoft'
  | 'groundShadow'
  | 'groundShadowEdge'
  | 'clueCircle'
  | 'clueSquare'
  | 'clueStar'
  | 'shineCore'
  | 'shineEdge'
  | 'storyVeil'
  | 'speakerPip'
  | 'speakerTwinkle'
  | 'speakerOwl'
  | 'storyDanger';

// Define common keys for colors
type CommonKeys = 'white' | 'black' | 'transparentBlack' | 'transparentWhite';

// Define theme colors with corresponding color values
const themeColors: Record<Keys, string> = {
  primary: '#141414',
  secondary: '#F1C336',
  gray: '#7B7B7B',
  error: '#E53E3E',
  pink: '#BA25EB',
  orange: '#F39C3C',
  lightBlue: '#3787FC',
  red: '#DD2C2C',
  darkBlue: '#374dfc',
  transparent: 'transparent',
  green: '#34A853',
  // Login / OTP palette (source app theme)
  cerulean: '#007AA4',
  alexis: '#BFCBE2',
  // ponytail: text on fixed brand fills (solid buttons, blue headers) — stays white in dark mode, unlike `white`
  onBrand: '#FFFFFF',
  shuttleGray: '#646774',
  lightSteelBlue: '#D9E3EF',
  borderGray: '#EAE7EE',
  charcoalTranslucent: '#33333325',
  // Story scenes: a painted picture looks the same in light and dark mode
  storyBackdrop: '#2D5948',
  storyCream: '#FFFAF0',
  storySand: '#ECD9B0',
  storyInk: '#33402A',
  storyShade: '#182C229E',
  speakerNarrator: '#8A6237',
  speakerMia: '#E3A62F',
  speakerOliver: '#3F7F86',
  speakerTilly: '#6F9A4C',
  medal: '#DCEBDC',
  medalOutline: '#C3B48F',
  medalQuestion: '#B5A57D',
  glowCore: '#FFF2A8EE',
  glowMiddle: '#FFE07AA8',
  glowEdge: '#FFD86000',
  flickerCore: '#FFF4B0',
  flickerMiddle: '#FFE27A88',
  flickerEdge: '#FFE27A00',
  moteCore: '#FFFBDC',
  moteEdge: '#FFF0A800',
  ripple: '#E9F6EA',
  rippleSoft: '#E9F6EA88',
  groundShadow: '#1D3320AA',
  groundShadowEdge: '#1D332000',
  clueCircle: '#4A78B8',
  clueSquare: '#CF5A6C',
  clueStar: '#E0A021',
  shineCore: '#CFF2FFCC',
  shineEdge: '#9FDDFF00',
  storyVeil: '#1F3A2E',
  speakerPip: '#A8683C',
  speakerTwinkle: '#F0B52E',
  speakerOwl: '#7A5AA6',
  storyDanger: '#B4453C'
};

// Define common colors with corresponding color values
const commonColors: Record<CommonKeys, string> = {
  white: '#FFFFFF',
  black: '#000000',
  transparentBlack: '#00000000',
  transparentWhite: '#FFFFFF00'
};

// Define ThemeColors as a combination of theme colors and common colors
export type ThemeColors = Record<Keys, string> & Record<CommonKeys, string>;

/**
 * A light theme object.
 * @returns {ThemeColors}
 */
const light: ThemeColors = {
  ...themeColors,
  black: commonColors.black,
  white: commonColors.white,
  transparentWhite: commonColors.transparentWhite,
  transparentBlack: commonColors.transparentBlack
};

/**
 * A dark theme object.
 * @returns {ThemeColors}
 */
const dark: ThemeColors = {
  ...themeColors,
  black: commonColors.white,
  white: commonColors.black,
  transparentWhite: commonColors.transparentBlack,
  transparentBlack: commonColors.transparentWhite
};

export enum ThemeModeEnum {
  'light' = 'light',
  'dark' = 'dark',
  'system' = 'system'
}

export type ThemeMode = ThemeModeEnum.light | ThemeModeEnum.dark;

export default { light, dark };
