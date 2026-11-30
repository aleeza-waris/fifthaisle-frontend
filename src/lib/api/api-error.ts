import axios from 'axios';

import { API_ERROR_CODES } from '@/lib/constants/api';

type ApiClientErrorOptions = {
  message: string;
  code: string;
  statusCode: number | null;
  details?: unknown;
  requestId?: string;
  clientRequestId?: string;
};

type ErrorRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ErrorRecord {
  return typeof value === 'object' && value !== null;
}

function getRequestId(headers: unknown, body: unknown): string | undefined {
  if (isRecord(body) && typeof body.requestId === 'string') {
    return body.requestId;
  }

  if (!isRecord(headers)) {
    return undefined;
  }

  const headerRequestId =
    typeof headers.get === 'function'
      ? headers.get('x-request-id')
      : headers['x-request-id'];

  return typeof headerRequestId === 'string' ? headerRequestId : undefined;
}

function getClientRequestId(headers: unknown): string | undefined {
  if (!isRecord(headers)) {
    return undefined;
  }

  const headerRequestId =
    typeof headers.get === 'function'
      ? headers.get('X-Client-Request-ID')
      : headers['X-Client-Request-ID'];

  return typeof headerRequestId === 'string' ? headerRequestId : undefined;
}

function getErrorBody(data: unknown): ErrorRecord | undefined {
  if (!isRecord(data) || !isRecord(data.error)) {
    return undefined;
  }

  return data.error;
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly statusCode: number | null;
  readonly details?: unknown;
  readonly requestId?: string;
  readonly clientRequestId?: string;

  constructor(options: ApiClientErrorOptions) {
    super(options.message);
    this.name = 'ApiClientError';
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.details = options.details;
    this.requestId = options.requestId;
    this.clientRequestId = options.clientRequestId;
  }

  get isAuthenticationError() {
    return this.statusCode === 401 || this.code === API_ERROR_CODES.unauthenticated;
  }
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new ApiClientError({
      message: 'An unexpected error occurred. Please try again.',
      code: API_ERROR_CODES.clientError,
      statusCode: null,
    });
  }

  const response = error.response;
  if (!response) {
    const isCancelled = error.code === 'ERR_CANCELED';
    const isTimeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';

    return new ApiClientError({
      message: isCancelled
        ? 'The request was cancelled.'
        : isTimeout
          ? 'The request timed out. Please try again.'
          : 'Unable to connect to the server. Check your connection and try again.',
      code: isCancelled
        ? API_ERROR_CODES.requestCancelled
        : isTimeout
          ? API_ERROR_CODES.requestTimeout
          : API_ERROR_CODES.networkError,
      statusCode: null,
      clientRequestId: getClientRequestId(error.config?.headers),
    });
  }

  const errorBody = getErrorBody(response.data);
  const message =
    errorBody && typeof errorBody.message === 'string'
      ? errorBody.message
      : 'The request could not be completed.';

  return new ApiClientError({
    message,
    code:
      errorBody && typeof errorBody.code === 'string'
        ? errorBody.code
        : API_ERROR_CODES.requestFailed,
    statusCode: response.status,
    details: errorBody?.details,
    requestId: getRequestId(response.headers, response.data),
    clientRequestId: getClientRequestId(error.config?.headers),
  });
}

export function isDefinitiveSessionFailure(error: unknown) {
  const normalizedError = normalizeApiError(error);

  return (
    normalizedError.statusCode === 401 &&
    (normalizedError.code === API_ERROR_CODES.sessionExpired ||
      normalizedError.code === API_ERROR_CODES.authenticationFailed)
  );
}
