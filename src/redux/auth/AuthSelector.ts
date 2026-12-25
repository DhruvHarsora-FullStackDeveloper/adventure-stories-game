import type { AuthStateType } from './AuthInitial';
import type { ErrorResponse, LoginUser, UserLoginData } from '../../types';
import type { RootStateType } from '../Store';

/**
 * A type that contains all the selectors for the auth state.
 * @typedef {Object} AuthSelectorsType
 * @property {(state: RootStateType) => AuthStateType} getAuth - The selector for the auth state.
 * @property {(state: RootStateType) => boolean} getLoading - The selector for the sign in loading state.
 * @property {(state: RootStateType) => boolean} getIsLoggedIn - The selector for the logged in state.
 * @property {(state: RootStateType) => LoginUser | undefined} getUser - The selector for the logged-in user.
 * @property {(state: RootStateType) => UserLoginData | undefined} getProfile - The selector for the login data.
 * @property {(state: RootStateType) => string | undefined} getToken - The selector for the token.
 * @property {(state: RootStateType) => string} getCountryName - The selector for the user's country.
 * @property {(state: RootStateType) => ErrorResponse | undefined} getError - The selector for the error.
 */
interface AuthSelectorsType {
  getAuth: (state: RootStateType) => AuthStateType;
  getLoading: (state: RootStateType) => boolean;
  getIsLoggedIn: (state: RootStateType) => boolean;
  getUser: (state: RootStateType) => LoginUser | undefined;
  getProfile: (state: RootStateType) => UserLoginData | undefined;
  getToken: (state: RootStateType) => string | undefined;
  getCountryName: (state: RootStateType) => string;
  getError: (state: RootStateType) => ErrorResponse | undefined;
}

/**
 * A type containing the selectors for the auth state.
 * @type {AuthSelectorsType}
 */
const AuthSelectors: AuthSelectorsType = {
  getAuth: (state: RootStateType): AuthStateType => state.auth,
  getLoading: (state: RootStateType): boolean => state.auth.isLoading,
  getIsLoggedIn: (state: RootStateType): boolean => state.auth.isLoggedIn,
  getUser: (state: RootStateType): LoginUser | undefined => state.auth.profile?.user,
  getProfile: (state: RootStateType): UserLoginData | undefined => state.auth.profile,
  getToken: (state: RootStateType): string | undefined => state.auth.token,
  getCountryName: (state: RootStateType): string => state.auth.countryName,
  getError: (state: RootStateType): ErrorResponse | undefined => state.auth.error
};

export default AuthSelectors;
