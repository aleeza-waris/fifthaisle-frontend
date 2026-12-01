import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import {
  ApiClientError,
  isDefinitiveSessionFailure,
  normalizeApiError,
} from '@/lib/api/api-error';
import { API_CONFIG, API_ERROR_CODES } from '@/lib/constants/api';
import { apiEndpoints } from '@/lib/api/endpoints';
import type { ApiSuccessResponse } from '@/types/api';
import {
  clearAdminAuthSession,
  getAdminAccessToken,
  getAdminCsrfToken,
  setAdminAuthSession,
} from '../admin-auth-session';
import type {
  AdminAuthChallenge,
  AdminAuthSessionData,
} from '../types/admin-auth';

type AdminAxiosConfig = AxiosRequestConfig & { _skipAdminRefresh?: boolean };
type RetryableAdminConfig = InternalAxiosRequestConfig & {
  _adminRetry?: boolean;
  _skipAdminRefresh?: boolean;
};

export const adminApi = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeoutMs,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let refreshPromise: Promise<void> | null = null;

function publicAdminRequest(url = '') {
  return [
    apiEndpoints.adminAuth.register,
    apiEndpoints.adminAuth.login,
    apiEndpoints.adminAuth.google,
    apiEndpoints.adminAuth.verifyOtp,
    apiEndpoints.adminAuth.resendOtp,
    apiEndpoints.adminAuth.csrf,
    apiEndpoints.adminAuth.refresh,
    apiEndpoints.adminAuth.logout,
  ].some((endpoint) => url.includes(endpoint));
}

function refreshAdminAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    let csrfToken = getAdminCsrfToken();
    if (!csrfToken) {
      const { data } = await adminApi.get<
        ApiSuccessResponse<{ csrfToken: string | null }>
      >(apiEndpoints.adminAuth.csrf, {
        withCredentials: true,
        _skipAdminRefresh: true,
      } as AdminAxiosConfig);
      csrfToken = data.data.csrfToken;

      if (!csrfToken) {
        clearAdminAuthSession();
        throw new ApiClientError({
          message: 'Your administrator session has expired. Sign in again.',
          code: API_ERROR_CODES.sessionExpired,
          statusCode: 401,
        });
      }
    }

    const { data } = await adminApi.post<ApiSuccessResponse<AdminAuthSessionData>>(
      apiEndpoints.adminAuth.refresh,
      {},
      {
        headers: { 'X-CSRF-Token': csrfToken },
        withCredentials: true,
        _skipAdminRefresh: true,
      } as AdminAxiosConfig
    );
    setAdminAuthSession(data.data);
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

adminApi.interceptors.request.use((config) => {
  config.headers.set('X-Client-Request-ID', globalThis.crypto.randomUUID());
  const accessToken = getAdminAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(normalizeApiError(error));
    }

    const request = error.config as RetryableAdminConfig | undefined;
    const shouldRefresh =
      request &&
      !request._adminRetry &&
      !request._skipAdminRefresh &&
      !publicAdminRequest(request.url) &&
      request.headers.has('Authorization') &&
      error.response?.status === 401;

    if (!shouldRefresh || !request) {
      return Promise.reject(normalizeApiError(error));
    }

    request._adminRetry = true;
    try {
      await refreshAdminAccessToken();
      const accessToken = getAdminAccessToken();
      if (!accessToken) {
        throw new Error('The administrator session refresh did not return an access token.');
      }
      request.headers.set('Authorization', `Bearer ${accessToken}`);
      return await adminApi.request(request);
    } catch (refreshError) {
      const normalizedError = normalizeApiError(refreshError);
      if (isDefinitiveSessionFailure(normalizedError)) {
        clearAdminAuthSession();
      }
      return Promise.reject(normalizedError);
    }
  }
);

async function postData<TData>(url: string, data: unknown) {
  const response = await adminApi.post<ApiSuccessResponse<TData>>(url, data, {
    _skipAdminRefresh: true,
  } as AdminAxiosConfig);
  return response.data.data;
}

export const adminAuthService = {
  register(data: { fullName: string; email: string; password: string; confirmPassword: string }) {
    return postData<AdminAuthChallenge>(apiEndpoints.adminAuth.register, data);
  },

  login(data: { email: string; password: string }) {
    return postData<AdminAuthChallenge>(apiEndpoints.adminAuth.login, data);
  },

  googleSignIn(idToken: string) {
    return postData<AdminAuthChallenge>(apiEndpoints.adminAuth.google, { idToken });
  },

  verifyOtp(data: { challengeToken: string; otp: string }) {
    return postData<AdminAuthSessionData | { verified: true; purpose: 'registration' }>(
      apiEndpoints.adminAuth.verifyOtp,
      data
    );
  },

  resendOtp(data: { challengeToken: string; purpose: 'registration' | 'login' }) {
    return postData<{ resent: true }>(apiEndpoints.adminAuth.resendOtp, data);
  },

  async restoreCsrfToken() {
    const response = await adminApi.get<ApiSuccessResponse<{ csrfToken: string | null }>>(
      apiEndpoints.adminAuth.csrf,
      { _skipAdminRefresh: true } as AdminAxiosConfig
    );
    return response.data.data.csrfToken;
  },

  async refresh(csrfToken = getAdminCsrfToken()) {
    const response = await adminApi.post<ApiSuccessResponse<AdminAuthSessionData>>(
      apiEndpoints.adminAuth.refresh,
      {},
      {
        headers: { 'X-CSRF-Token': csrfToken ?? '' },
        withCredentials: true,
        _skipAdminRefresh: true,
      } as AdminAxiosConfig
    );
    return response.data.data;
  },

  async logout() {
    const response = await adminApi.post<ApiSuccessResponse<{ loggedOut: boolean }>>(
      apiEndpoints.adminAuth.logout,
      {},
      {
        headers: { 'X-CSRF-Token': getAdminCsrfToken() ?? '' },
        withCredentials: true,
        _skipAdminRefresh: true,
      } as AdminAxiosConfig
    );
    return response.data.data;
  },

  async current() {
    try {
      const response = await adminApi.get<
        ApiSuccessResponse<{ administrator: AdminAuthSessionData['administrator'] }>
      >(apiEndpoints.adminAuth.current);
      return response.data.data.administrator;
    } catch (error) {
      throw normalizeApiError(error);
    }
  },
};
