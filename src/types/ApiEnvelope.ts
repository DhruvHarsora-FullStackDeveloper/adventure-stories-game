/**
 * Standard backend envelope: `{ code, data, success, message }` (some endpoints use `responseData`).
 */
export interface ApiEnvelope<T> {
  code?: number;
  success?: boolean;
  message?: string;
  errorMessage?: string;
  data?: T;
  responseData?: T;
}

/** Envelope for responses whose data the app does not read. */
export type GenericApiResponse = ApiEnvelope<unknown>;
