import type { CountryOption } from '../../../../types';

/**
 * Login step state and handlers (from `useSignin`).
 * @property {string} phone - digits only; cleared when an email is typed.
 * @property {string} email - no whitespace; cleared when a phone is typed.
 * @property {CountryOption} selectedCountry - phone country (dial code + validation).
 * @property {boolean} isCountryDropdownVisible - whether the country list is open.
 * @property {boolean} loading - signIn in progress.
 */
export interface SigninFormPropsType {
  phone: string;
  email: string;
  selectedCountry: CountryOption;
  isCountryDropdownVisible: boolean;
  loading: boolean;
  onPhoneChange: (text: string) => void;
  onEmailChange: (text: string) => void;
  onToggleCountryDropdown: () => void;
  onCloseCountryDropdown: () => void;
  onSelectCountry: (country: CountryOption) => void;
  onLogin: () => void;
}
