/**
 * Per-environment, per-country servers (source `configUrl.js` + `Src/Utils/countryBaseUrl.js`).
 * The environment is picked with the toggle on the login screen (see `getServerEnv` in services/Storage).
 * ponytail: dev + UAT only. Add a `prod` entry here when production URLs are known.
 */
const SERVER_URLS = Object.freeze({
  dev: {
    india: {
      BACKEND: 'https://dev-in-api.literacycoach.online/',
      TEACHER_OBSERVATION: 'https://dev-in-python.literacycoach.online'
    },
    vietnam: {
      BACKEND: 'https://dev-vn-api.literacycoach.online/',
      TEACHER_OBSERVATION: 'https://dev-vn-python.literacycoach.online'
    }
  },
  uat: {
    india: {
      BACKEND: 'https://uat-in-api.literacycoach.online/',
      TEACHER_OBSERVATION: 'https://uat-in-python.literacycoach.online'
    },
    vietnam: {
      BACKEND: 'https://uat-vn-api.literacycoach.online/',
      TEACHER_OBSERVATION: 'https://uat-vn-python.literacycoach.online'
    }
  }
});

export type ServerEnv = keyof typeof SERVER_URLS;
type CountryUrls = (typeof SERVER_URLS)[ServerEnv];
export type ServerCountry = keyof CountryUrls;
export type ServerKey = keyof CountryUrls[ServerCountry];

export const SERVER_ENVS = Object.keys(SERVER_URLS) as ServerEnv[];
export const DEFAULT_SERVER_ENV: ServerEnv = 'dev';
export const DEFAULT_COUNTRY: ServerCountry = 'india';

/**
 * Narrows a stored value to a known environment.
 * @param {unknown} value - e.g. a value read from storage
 * @returns {boolean} true when `value` is a key of SERVER_URLS
 */
export const isServerEnv = (value: unknown): value is ServerEnv =>
  typeof value === 'string' && value in SERVER_URLS;

/**
 * Server urls for an environment and country, falling back to India (source `getServerUrlsForCountry`).
 * @param {string | null} [countryName] - e.g. "India", "Vietnam"
 * @param {ServerEnv} [env] - `dev` (default) or `uat`
 * @returns {Record<ServerKey, string>} urls
 */
export const getServerUrlsForCountry = (
  countryName?: string | null,
  env: ServerEnv = DEFAULT_SERVER_ENV
): Record<ServerKey, string> => {
  const urls = SERVER_URLS[env];
  const name = (countryName || DEFAULT_COUNTRY).toLowerCase();
  return name in urls ? urls[name as ServerCountry] : urls[DEFAULT_COUNTRY];
};

export default SERVER_URLS;
