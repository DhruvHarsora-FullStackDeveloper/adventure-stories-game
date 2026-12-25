/**
 * Represents the response from an API request.
 */
export interface ErrorResponse {
  message?: string;
  /** HTTP status of the failed response (undefined for network / cancel errors). */
  status?: number;
  /** Backend `errorMessage` field, when the response has one. */
  errorMessage?: string;
}
