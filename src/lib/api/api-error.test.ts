import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';

import { ApiClientError, normalizeApiError } from './api-error';
import apiClient from './axios';

describe('normalizeApiError', () => {
  it('extracts the backend error contract, validation details, and request ID', () => {
    const error = {
      isAxiosError: true,
      response: {
        status: 422,
        data: {
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Request validation failed',
            details: [{ field: 'email', code: 'invalid_format', message: 'Enter a valid email' }],
          },
        },
        headers: new AxiosHeaders({ 'x-request-id': 'req-validation' }),
      },
    };

    const normalized = normalizeApiError(error);

    expect(normalized).toBeInstanceOf(ApiClientError);
    expect(normalized.statusCode).toBe(422);
    expect(normalized.code).toBe('VALIDATION_FAILED');
    expect(normalized.details).toEqual([
      { field: 'email', code: 'invalid_format', message: 'Enter a valid email' },
    ]);
    expect(normalized.requestId).toBe('req-validation');
  });

  it('normalizes network errors without exposing raw transport details', () => {
    const normalized = normalizeApiError(new AxiosError('private network detail', 'ERR_NETWORK'));

    expect(normalized.code).toBe('NETWORK_ERROR');
    expect(normalized.statusCode).toBeNull();
    expect(normalized.message).toContain('Unable to connect');
    expect(normalized.message).not.toContain('private network detail');
  });

  it('identifies authentication status without implementing authentication flows', () => {
    const normalized = normalizeApiError({
      isAxiosError: true,
      response: {
        status: 401,
        data: {
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication is required',
          },
          requestId: 'req-auth',
        },
        headers: new AxiosHeaders(),
      },
    });

    expect(normalized.isAuthenticationError).toBe(true);
    expect(normalized.requestId).toBe('req-auth');
  });

  it('normalizes failed responses through the shared Axios interceptor', async () => {
    const originalAdapter = apiClient.defaults.adapter;
    let clientRequestId: unknown;
    apiClient.defaults.adapter = async (config) => {
      clientRequestId = config.headers.get('X-Client-Request-ID');
      const response: AxiosResponse = {
        data: {
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Request validation failed',
          },
          requestId: 'req-interceptor',
        },
        status: 400,
        statusText: 'Bad Request',
        headers: new AxiosHeaders(),
        config,
      };

      throw new AxiosError('internal transport detail', 'ERR_BAD_REQUEST', config, undefined, response);
    };

    try {
      await expect(apiClient.get('/invalid')).rejects.toMatchObject({
        name: 'ApiClientError',
        code: 'VALIDATION_FAILED',
        statusCode: 400,
        requestId: 'req-interceptor',
      });
      expect(clientRequestId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
    } finally {
      apiClient.defaults.adapter = originalAdapter;
    }
  });
});
