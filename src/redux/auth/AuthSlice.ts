import {
  createSlice,
  type ActionReducerMapBuilder,
  type Dispatch,
  type Draft,
  type PayloadAction
} from '@reduxjs/toolkit';
import { backendAPI, createAsyncThunkWithCancelToken } from '../../configs';
import { APIConst, MMKVKeys, ToolkitAction } from '../../constants';
import { setStorageString, storage } from '../../services';
import INITIAL_STATE, { getStartupState, loginStateFrom, type AuthStateType } from './AuthInitial';
import type {
  ErrorResponse,
  GenericApiResponse,
  OtpResponse,
  UserLoginData,
  VerifyOtpResponse
} from '../../types';

/**
 * POST v1/teacher/signIn `{ type, phone, country_code } | { type, email }` — sends the OTP.
 * Uses the country backend, like the source `ApiRequest` (India until a user is saved).
 */
const signIn = createAsyncThunkWithCancelToken<OtpResponse>(
  ToolkitAction.signIn,
  'POST',
  APIConst.signIn,
  backendAPI
);

/** POST v1/teacher/verifyOtp `{ otp, type, phone, country_code } | { otp, type, email }`. */
const verifyOtp = createAsyncThunkWithCancelToken<VerifyOtpResponse>(
  ToolkitAction.verifyOtp,
  'POST',
  APIConst.verifyOtp,
  backendAPI
);

/** PUT v1/teacher/resendOtp `{ type, phone, country_code } | { type, email }`. */
const resendOtp = createAsyncThunkWithCancelToken<OtpResponse>(
  ToolkitAction.resendOtp,
  'PUT',
  APIConst.resendOtp,
  backendAPI
);

/** POST v1/errors — best-effort error report, sent without auth header. */
const logError = createAsyncThunkWithCancelToken<GenericApiResponse>(
  ToolkitAction.logError,
  'POST',
  APIConst.errorLog,
  backendAPI
);

/**
 * Creating a auth slice of the redux store
 * @param {AuthStateType} state - The current state of the auth reducer.
 * @param {Action} action - The action to handle.
 * @returns {AuthStateType} The new state of the auth reducer.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: getStartupState,
  reducers: {
    /**
     * Sets the logged in state.
     * @param {AuthStateType} state - The current auth state.
     * @param {PayloadAction<boolean>} action - The action with the logged in value.
     */
    setLoggedIn: (state: Draft<AuthStateType>, action: PayloadAction<boolean>) => {
      state.isLoggedIn = action.payload;
    },
    /**
     * Stores the verified login (source `setProfileData` + `setUserToken` + `setCountryName`)
     * and logs the user in. Use `AuthActions.login`, which also saves it to MMKV.
     * @param {AuthStateType} state - The current auth state.
     * @param {PayloadAction<UserLoginData>} action - `verifyOtp` response data.
     * @returns {AuthStateType} The logged-in state.
     */
    setLoginData: (state: Draft<AuthStateType>, action: PayloadAction<UserLoginData>) => ({
      ...state,
      ...loginStateFrom(action.payload)
    }),
    /**
     * Resets the entire auth state to its initial value. Use `AuthActions.logout`, which also
     * clears the saved login.
     * @returns {AuthStateType} The reset initial state.
     */
    resetAuth: () => INITIAL_STATE
  },
  extraReducers: (builder: ActionReducerMapBuilder<AuthStateType>) => {
    builder.addCase(signIn.pending, (state: Draft<AuthStateType>) => {
      state.isLoading = true;
      state.error = undefined;
    });
    builder.addCase(signIn.fulfilled, (state: Draft<AuthStateType>) => {
      state.isLoading = false;
    });
    builder.addCase(
      signIn.rejected,
      (state: Draft<AuthStateType>, action: PayloadAction<ErrorResponse | undefined>) => {
        state.isLoading = false;
        state.error = action.payload;
      }
    );
  }
});

/**
 * Completes the OTP login: saves the verified login as JSON under MMKV `userLoginData` (source
 * AsyncStorage key, read on app start), then stores it in redux and logs in.
 * @param {UserLoginData} data - `verifyOtp` response data
 * @returns {Function} thunk
 */
const login =
  (data: UserLoginData) =>
  (dispatch: Dispatch): void => {
    setStorageString(MMKVKeys.userLoginData, data);
    dispatch(authSlice.actions.setLoginData(data));
  };

/**
 * Logs out: clears the saved login (`userLoginData`) and resets the auth state.
 * @returns {Function} thunk
 */
const logout =
  () =>
  (dispatch: Dispatch): void => {
    storage.remove(MMKVKeys.userLoginData);
    dispatch(authSlice.actions.resetAuth());
  };

/* Exporting the reducer function that will be used in the root reducer. */
export const AuthReducer = authSlice.reducer;

/**
 * Creates an object with all of the actions for the auth slice.
 * @returns {Object} - An object with all of the actions for the auth slice.
 */
export const AuthActions = {
  ...authSlice.actions,
  login,
  logout,
  signIn,
  verifyOtp,
  resendOtp,
  logError
};
