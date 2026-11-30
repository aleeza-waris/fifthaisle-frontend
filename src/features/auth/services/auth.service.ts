import type { ApiSuccessResponse } from '@/types/api';
import type { AuthSessionData } from '../types/auth';
import apiClient from '@/lib/api/axios';
import { apiEndpoints } from '@/lib/api/endpoints';
import { getCsrfToken, setCsrfToken } from '../auth-session';

async function postData<TData>(url: string, data: unknown) {
  const response = await apiClient.post<ApiSuccessResponse<TData>>(url, data);
  return response.data.data;
}

export const authService = {
  register(data: { fullName: string; email: string; password: string }) {
    return postData<{ accepted: boolean; message: string }>(apiEndpoints.auth.register, data);
  },

  login(data: { email: string; password: string }) {
    return postData<AuthSessionData>(apiEndpoints.auth.login, data);
  },

  googleSignIn(idToken: string) {
    return postData<AuthSessionData>(apiEndpoints.auth.google, { idToken });
  },

  verifyEmail(token: string) {
    return postData<{ verified: boolean }>(apiEndpoints.auth.verifyEmail, { token });
  },

  resendVerification(email: string) {
    return postData<{ accepted: boolean; message: string }>(
      apiEndpoints.auth.resendVerification,
      { email }
    );
  },

  forgotPassword(email: string) {
    return postData<{ accepted: boolean; message: string }>(
      apiEndpoints.auth.forgotPassword,
      { email }
    );
  },

  resetPassword(token: string, password: string) {
    return postData<{ changed: boolean }>(apiEndpoints.auth.resetPassword, { token, password });
  },

  async restoreCsrfToken() {
    const response = await apiClient.get<ApiSuccessResponse<{ csrfToken: string | null }>>(
      apiEndpoints.auth.csrf
    );
    setCsrfToken(response.data.data.csrfToken);
    return response.data.data.csrfToken;
  },

  async refresh() {
    const response = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      apiEndpoints.auth.refresh,
      {},
      {
        headers: { 'X-CSRF-Token': getCsrfToken() ?? '' },
        withCredentials: true,
      }
    );
    return response.data.data;
  },

  async logout() {
    const response = await apiClient.post<ApiSuccessResponse<{ loggedOut: boolean }>>(
      apiEndpoints.auth.logout,
      {},
      {
        headers: { 'X-CSRF-Token': getCsrfToken() ?? '' },
        withCredentials: true,
      }
    );
    return response.data.data;
  },

  linkGoogleIdentity(data: { idToken: string; password: string }) {
    return postData<{ linked: boolean }>(apiEndpoints.auth.linkGoogleIdentity, data);
  },
};
