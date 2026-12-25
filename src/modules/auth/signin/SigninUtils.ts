// cspell:ignore netinfo
import NetInfo from '@react-native-community/netinfo';
import { getCalendars, getLocales } from 'expo-localization';
import { Alert } from 'react-native';
import { AuthConst, Strings } from '../../../constants';
import { globalMetrics } from '../../../theme';
import type { CountryOption } from '../../../types';

/**
 * Shows a message (source `GlobalToast.show`; this app has no toast, so an alert).
 * @param {string} title - alert title
 * @param {string} [message] - alert message
 */
export const showMessage = (title: string, message?: string): void => Alert.alert(title, message);

/**
 * Shows the "no internet" message when offline (source `showNetworkErrorToast`).
 * @returns {Promise<boolean>} true when offline
 */
export const isOffline = async (): Promise<boolean> => {
  const { isConnected } = await NetInfo.fetch();
  if (!isConnected) showMessage(Strings.Auth.error, Strings.Auth.errNoInternet);
  return !isConnected;
};

/**
 * Whether a thunk rejection comes from `abort()` (screen unmounted), which must stay silent.
 * @param {unknown} error - unwrap rejection
 * @returns {boolean} true for an abort
 */
export const isAbortError = (error: unknown): boolean =>
  (error as { name?: string } | undefined)?.name === 'AbortError';

/**
 * Login country picked from device signals (source `getDefaultCountry` / `detectUserCountryFromDevice`):
 * locale region first (trusted on iOS), then on Android time zone, then currency, else India.
 * @returns {CountryOption} the default phone country
 */
export const getDefaultCountry = (): CountryOption => {
  const { countryOptions, countryDetection } = AuthConst;
  const locales = getLocales();
  const byRegion = countryDetection.find((entry) => entry.regionCode === locales[0]?.regionCode);
  if (byRegion) return countryOptions[byRegion.country];
  if (globalMetrics.isIos) return countryOptions.india;

  const timeZone = getCalendars()[0]?.timeZone ?? '';
  const currencies = locales.map((locale) => locale.currencyCode ?? '');
  const match =
    countryDetection.find((entry) => entry.timeZones.includes(timeZone)) ??
    countryDetection.find((entry) => entry.currencies.some((c) => currencies.includes(c)));
  return countryOptions[match?.country ?? 'india'];
};
