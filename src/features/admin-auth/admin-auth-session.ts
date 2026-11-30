import type {
  AdminAuthChallenge,
  AdminAuthSessionData,
  AdminAuthSessionState,
} from './types/admin-auth';

let session: AdminAuthSessionState = null;
let challenge: AdminAuthChallenge | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function getAdminAuthSession() {
  return session;
}

export function getAdminAuthChallenge() {
  return challenge;
}

export function subscribeToAdminAuth(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setAdminAuthSession(value: AdminAuthSessionData) {
  session = value;
  challenge = null;
  notifyListeners();
}

export function setAdminAuthChallenge(value: AdminAuthChallenge | null) {
  challenge = value;
  notifyListeners();
}

export function clearAdminAuthSession() {
  session = null;
  notifyListeners();
}

export function getAdminAccessToken() {
  return session?.accessToken ?? null;
}

export function getAdminCsrfToken() {
  return session?.csrfToken ?? null;
}
