import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import { ApiClientError, isDefinitiveSessionFailure, normalizeApiError } from './api-error';
import { API_CONFIG, API_ERROR_CODES } from '@/lib/constants/api';
import { apiEndpoints } from './endpoints';
import {
  clearAuthSession,
  getAccessToken,
  getCsrfToken,
  setAuthSession,
  setCsrfToken,
} from '@/features/auth/auth-session';
import type { ApiSuccessResponse } from '@/types/api';
import type { AuthSessionData } from '@/features/auth/types/auth';

type AuthAxiosConfig = AxiosRequestConfig & { _skipAuthRefresh?: boolean };
type RetryableAxiosConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
  _skipAuthRefresh?: boolean;
};

const apiClient = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeoutMs,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let refreshPromise: Promise<void> | null = null;

function isPublicAuthRequest(url = '') {
  return [
    apiEndpoints.auth.register,
    apiEndpoints.auth.login,
    apiEndpoints.auth.google,
    apiEndpoints.auth.verifyEmail,
    apiEndpoints.auth.resendVerification,
    apiEndpoints.auth.forgotPassword,
    apiEndpoints.auth.resetPassword,
    apiEndpoints.auth.csrf,
    apiEndpoints.auth.refresh,
    apiEndpoints.auth.logout,
  ].some((endpoint) => url.includes(endpoint));
}

function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    let csrfToken = getCsrfToken();
    if (!csrfToken) {
      const { data } = await apiClient.get<
        ApiSuccessResponse<{ csrfToken: string | null }>
      >(apiEndpoints.auth.csrf, {
        withCredentials: true,
        _skipAuthRefresh: true,
      } as AuthAxiosConfig);
      csrfToken = data.data.csrfToken;
      setCsrfToken(csrfToken);

      if (!csrfToken) {
        clearAuthSession();
        throw new ApiClientError({
          message: 'Your session has expired. Please sign in again.',
          code: API_ERROR_CODES.sessionExpired,
          statusCode: 401,
        });
      }
    }

    const config: AuthAxiosConfig = {
      withCredentials: true,
      headers: { 'X-CSRF-Token': csrfToken },
      _skipAuthRefresh: true,
    };
    const { data } = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      apiEndpoints.auth.refresh,
      {},
      config
    );
    setAuthSession(data.data);
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  config.headers.set('X-Client-Request-ID', globalThis.crypto.randomUUID());
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(normalizeApiError(error));
    }

    const request = error.config as RetryableAxiosConfig | undefined;
    const shouldRefresh =
      request &&
      !request._authRetry &&
      !request._skipAuthRefresh &&
      !isPublicAuthRequest(request.url) &&
      request.headers.has('Authorization') &&
      error.response?.status === 401;

    if (!shouldRefresh || !request) {
      return Promise.reject(normalizeApiError(error));
    }

    request._authRetry = true;
    try {
      await refreshAccessToken();
      const accessToken = getAccessToken();
      if (!accessToken) {
        throw new Error('The session refresh did not return an access token.');
      }
      request.headers.set('Authorization', `Bearer ${accessToken}`);
      return await apiClient.request(request);
    } catch (refreshError) {
      const normalizedError = normalizeApiError(refreshError);
      if (isDefinitiveSessionFailure(normalizedError)) {
        clearAuthSession();
      }
      return Promise.reject(normalizedError);
    }
  }
);

export default apiClient;
