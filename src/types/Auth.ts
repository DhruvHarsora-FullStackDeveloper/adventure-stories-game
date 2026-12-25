import type { ApiEnvelope } from './ApiEnvelope';
import type { ServerCountry } from '../constants/ServerUrls';
import type { ImageSourcePropType } from 'react-native';

/** Logged-in teacher, `userLoginData.user` (only the fields the app reads). */
export interface LoginUser {
  _id?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  /** e.g. "India", "Vietnam" — picks the country server. */
  country_name?: string;
}

/** `verifyOtp` `data`, persisted as JSON under MMKV `userLoginData` (source AsyncStorage key). */
export interface UserLoginData {
  _id?: string;
  token?: string;
  user?: LoginUser;
}

/** A phone country option on the login screen (source `COUNTRY_OPTIONS` + phone validation config). */
export interface CountryOption {
  country: ServerCountry;
  /** dial code, e.g. `+91` */
  code: string;
  flag: ImageSourcePropType;
  /** required phone length */
  digits: number;
  /** message shown when the phone length is wrong */
  phoneError: string;
}

/** Device signals that map to a login country (source `COUNTRY_DETECTION_CONFIG`). */
export interface CountryDetection {
  country: ServerCountry;
  regionCode: string;
  timeZones: string[];
  currencies: string[];
}

/** Identifies the user for `signIn` / `resendOtp` (and `verifyOtp` with the otp added). */
export type LoginIdentity =
  | { type: 'phone'; phone: string; country_code: string }
  | { type: 'email'; email: string };

/** `verifyOtp` body. */
export type VerifyOtpPayload = LoginIdentity & { otp: string };

/** `signIn` / `resendOtp` response (`data.otp` is only returned by dev servers). */
export type OtpResponse = ApiEnvelope<{ otp?: string }>;

/** `verifyOtp` response. */
export type VerifyOtpResponse = ApiEnvelope<UserLoginData>;
