// cspell:ignore Minh Kolkata
import { Icons } from '../assets';
import Strings from './Strings';
import type { CountryDetection, CountryOption } from '../types';

/**
 * Login / OTP constants (values identical to the source app).
 * @type {Object}
 */
export default Object.freeze({
  /** Phone countries offered by the login country picker (source `COUNTRY_OPTIONS`). */
  countryOptions: Object.freeze<Record<CountryOption['country'], CountryOption>>({
    india: {
      country: 'india',
      code: '+91',
      flag: Icons.indianFlag,
      digits: 10,
      phoneError: Strings.Auth.errValid10DigitPhone
    },
    vietnam: {
      country: 'vietnam',
      code: '+84',
      flag: Icons.vietnamFlag,
      digits: 9,
      phoneError: Strings.Auth.errValid9DigitPhone
    }
  }),
  /** Device region codes mapped to a login country (source `COUNTRY_DETECTION_CONFIG`). */
  countryDetection: Object.freeze<CountryDetection[]>([
    {
      country: 'vietnam',
      regionCode: 'VN',
      timeZones: ['Asia/Ho_Chi_Minh', 'Asia/Saigon'],
      currencies: ['VND']
    },
    {
      country: 'india',
      regionCode: 'IN',
      timeZones: ['Asia/Kolkata', 'Asia/Calcutta'],
      currencies: ['INR']
    }
  ]),
  emailRegex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
  otpLength: 4,
  /** Seconds before "Resend OTP" is enabled. */
  resendOtpSeconds: 90,
  /** `screen_name` / `endpoint` sent to the error log API (source `errorLogger(…, 'Login:')`). */
  errorLogContext: 'Login:'
});
