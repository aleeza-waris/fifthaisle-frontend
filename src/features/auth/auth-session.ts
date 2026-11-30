import type { AuthSessionData, AuthSessionState } from './types/auth';

const emptySession: AuthSessionState = {
  accessToken: null,
  csrfToken: null,
  customer: null,
};

let session: AuthSessionState = emptySession;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function getAuthSession() {
  return session;
}

export function subscribeToAuthSession(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setAuthSession(value: AuthSessionData) {
  session = {
    accessToken: value.accessToken,
    csrfToken: value.csrfToken,
    customer: value.customer,
  };
  notifyListeners();
}

export function setCsrfToken(csrfToken: string | null) {
  session = { ...session, csrfToken };
  notifyListeners();
}

export function clearAuthSession() {
  session = emptySession;
  notifyListeners();
}

export function getAccessToken() {
  return session.accessToken;
}

export function getCsrfToken() {
  return session.csrfToken;
}
