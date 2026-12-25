import { getUserLoginData } from '../../services';
import type { ErrorResponse, UserLoginData } from '../../types';

/**
 * The state of the authentication process.
 * @typedef {Object} AuthStateType
 * @property {UserLoginData | undefined} profile - `verifyOtp` data (source `profile.profileData`).
 * @property {string | undefined} token - The bearer token (source `profile.userToken`).
 * @property {string} countryName - `user.country_name`, e.g. "India" (source `profile.countryName`).
 * @property {boolean} isLoading - Whether a sign in request is in progress.
 * @property {boolean} isLoggedIn - Whether the user is currently logged in.
 * @property {ErrorResponse | undefined} error - The error object if there was an error.
 */
export interface AuthStateType {
  profile?: UserLoginData;
  token?: string;
  countryName: string;
  isLoading: boolean;
  isLoggedIn: boolean;
  error?: ErrorResponse;
}

/**
 * Defining the initial (logged out) state of the auth reducer.
 * @returns {AuthStateType} The initial state of the auth reducer.
 */
const INITIAL_STATE: AuthStateType = {
  profile: undefined,
  token: undefined,
  countryName: '',
  isLoading: false,
  isLoggedIn: false,
  error: undefined
};

/**
 * Maps the saved login data to the logged-in auth state.
 * @param {UserLoginData} data - `verifyOtp` response data
 * @returns {Partial<AuthStateType>} logged-in fields
 */
export const loginStateFrom = (data: UserLoginData): Partial<AuthStateType> => ({
  profile: data,
  token: data.token,
  countryName: data.user?.country_name ?? '',
  isLoggedIn: true
});

/**
 * Startup state: logged in when MMKV `userLoginData` exists (source Splash check), so the
 * saved login is the single source of truth and auth is not redux-persisted.
 * @returns {AuthStateType} the initial auth state
 */
export const getStartupState = (): AuthStateType => {
  const data = getUserLoginData();
  return data ? { ...INITIAL_STATE, ...loginStateFrom(data) } : INITIAL_STATE;
};

export default INITIAL_STATE;
