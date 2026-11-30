export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL?.trim() || 'http://localhost:5000',
  timeoutMs: 10_000,
} as const;

export const API_ERROR_CODES = {
  networkError: 'NETWORK_ERROR',
  requestTimeout: 'REQUEST_TIMEOUT',
  requestCancelled: 'REQUEST_CANCELLED',
  requestFailed: 'REQUEST_FAILED',
  clientError: 'CLIENT_ERROR',
  unauthenticated: 'UNAUTHENTICATED',
  sessionExpired: 'SESSION_EXPIRED',
  authenticationFailed: 'AUTHENTICATION_FAILED',
} as const;
