import _ from 'lodash';
import { createMMKV } from 'react-native-mmkv';
import MMKVKeys from '../constants/MMKVKeys';
import {
  DEFAULT_SERVER_ENV,
  getServerUrlsForCountry,
  isServerEnv,
  type ServerEnv,
  type ServerKey
} from '../constants/ServerUrls';
import { globalMetrics } from '../theme';
import type { UserLoginData } from '../types';
import type { Storage } from 'redux-persist';
/**
 * A wrapper around the MMKV class that provides a simple interface for storing and retrieving
 * data.
 */
export const storage = createMMKV({
  id: globalMetrics.isWeb ? 'mmkv.default' : 'DemoProject-storage',
  encryptionKey: globalMetrics.isWeb ? undefined : 'DemoProject'
});

/**
 * A type that can be stored in localStorage.
 * @typedef {boolean | string | number | object} StorageStringType
 */
export type StorageStringType = boolean | string | number | object;

/**
 * "Get a value from storage, and if it doesn't exist, return the default value."
 * The function is generic, so you can pass in a string, number, boolean, or object as the default
 * value
 * @param {string} key - The key to store the value under.
 * @param {T} defaultValue - The default value to return if the key doesn't exist.
 * @returns {T} The return type is T, which is a generic type.
 */
export function getStorageString<T extends StorageStringType>(key: string, defaultValue: T): T {
  const value = storage.getString(key) ?? '';
  if (_.isEmpty(value)) {
    return defaultValue;
  } else if (typeof defaultValue === 'boolean') {
    return Boolean(value) as T;
  } else if (typeof defaultValue === 'string') {
    return String(value) as T;
  } else if (typeof defaultValue === 'number') {
    return Number(value) as T;
  }
  return JSON.parse(value);
}

/**
 * "This function sets a value in the local storage, and it accepts a string, boolean,
 * number, or object as the value."
 *
 * The first line of the function is a type guard. It checks to see if the value is a boolean, string,
 * or number. If it is, then the value is assigned to the value variable. If it isn't, then the value
 * is converted to a string and assigned to the value variable
 * @param {string} key - The key to store the value under.
 * @param {T} newValue - The new value to set.
 * @returns None
 */
export function setStorageString<T extends StorageStringType>(key: string, newValue: T): void {
  let value: string;
  if (
    typeof newValue === 'boolean' ||
    typeof newValue === 'string' ||
    typeof newValue === 'number'
  ) {
    value = newValue as string;
  } else {
    value = JSON.stringify(newValue);
  }
  storage.set(key, value);
}
/**
 * Logged-in user saved under `userLoginData` after OTP verification (source Splash reads the same key).
 * @returns {UserLoginData | null} the saved login data, null when logged out or unreadable
 */
export function getUserLoginData(): UserLoginData | null {
  try {
    const value = storage.getString(MMKVKeys.userLoginData);
    return value ? (JSON.parse(value) as UserLoginData) : null;
  } catch {
    return null;
  }
}

/**
 * Country of the logged-in user (`userLoginData.user.country_name`), read at call time.
 * @returns {string | undefined} e.g. "India"; undefined when logged out (callers fall back to India)
 */
export const getLoggedInCountryName = (): string | undefined =>
  getUserLoginData()?.user?.country_name;

/**
 * Server environment picked on the login screen (dev when never picked).
 * @returns {ServerEnv} `dev` or `uat`
 */
export const getServerEnv = (): ServerEnv => {
  const value = storage.getString(MMKVKeys.serverEnv);
  return isServerEnv(value) ? value : DEFAULT_SERVER_ENV;
};

/**
 * Saves the server environment picked on the login screen.
 * @param {ServerEnv} env - `dev` or `uat`
 */
export const setServerEnv = (env: ServerEnv): void => {
  storage.set(MMKVKeys.serverEnv, env);
};

/**
 * Server urls for the picked environment and the logged-in user's country, read at call time.
 * @param {string | null} [countryName] - defaults to the logged-in user's country (India when unknown)
 * @returns {Record<ServerKey, string>} urls
 */
export const getCurrentServerUrls = (
  countryName: string | null | undefined = getLoggedInCountryName()
): Record<ServerKey, string> => getServerUrlsForCountry(countryName, getServerEnv());

export const reduxStorage: Storage = {
  setItem: (key: string, value: any) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: (key: string) => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: (key: string) => {
    storage.remove(key);
    return Promise.resolve();
  }
};
