/**
 * A constant freezing object that contains the paths to the API endpoint url.
 * `v1/...` paths are relative to the country backend url (`ServerUrls`, see `backendAPI`).
 * @type {Object}
 */
export default Object.freeze({
  signIn: 'v1/teacher/signIn',
  verifyOtp: 'v1/teacher/verifyOtp',
  resendOtp: 'v1/teacher/resendOtp',
  errorLog: 'v1/errors'
});
