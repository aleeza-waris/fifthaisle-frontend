'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import {
  isDefinitiveSessionFailure,
  normalizeApiError,
} from '@/lib/api/api-error';
import {
  clearAdminAuthSession,
  getAdminAuthChallenge,
  getAdminAuthSession,
  setAdminAuthChallenge,
  setAdminAuthSession,
  subscribeToAdminAuth,
} from './admin-auth-session';
import { adminAuthService } from './services/admin-auth.service';
import type {
  AdminAuthChallenge,
  AdminAuthSessionData,
  AdminAuthSessionState,
} from './types/admin-auth';

type AdminAuthContextValue = {
  session: AdminAuthSessionState;
  challenge: AdminAuthChallenge | null;
  isRestoringSession: boolean;
  restorationError: string | null;
  retrySessionRestore: () => Promise<void>;
  signIn: (data: { email: string; password: string }) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  verifyOtp: (data: { challengeToken: string; otp: string }) => Promise<
    | AdminAuthSessionData
    | { verified: true; purpose: 'registration' }
  >;
  resendOtp: (data: {
    challengeToken: string;
    purpose: 'registration' | 'login';
  }) => Promise<void>;
  signOut: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);
let sessionRestoration: Promise<void> | null = null;

function restoreAdminSession() {
  if (!sessionRestoration) {
    sessionRestoration = (async () => {
      const csrfToken = await adminAuthService.restoreCsrfToken();
      if (csrfToken) {
        setAdminAuthSession(await adminAuthService.refresh(csrfToken));
      } else {
        clearAdminAuthSession();
      }
    })().finally(() => {
      sessionRestoration = null;
    });
  }
  return sessionRestoration;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(
    subscribeToAdminAuth,
    getAdminAuthSession,
    () => null
  );
  const challenge = useSyncExternalStore(
    subscribeToAdminAuth,
    getAdminAuthChallenge,
    () => null
  );
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [restorationError, setRestorationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void restoreAdminSession()
      .then(() => {
        if (active) {
          setRestorationError(null);
        }
      })
      .catch((error: unknown) => {
        const normalizedError = normalizeApiError(error);
        if (isDefinitiveSessionFailure(normalizedError)) {
          clearAdminAuthSession();
        } else if (active) {
          setRestorationError(normalizedError.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsRestoringSession(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const retrySessionRestore = useCallback(async () => {
    setIsRestoringSession(true);
    try {
      await restoreAdminSession();
      setRestorationError(null);
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      if (isDefinitiveSessionFailure(normalizedError)) {
        clearAdminAuthSession();
        setRestorationError(null);
      } else {
        setRestorationError(normalizedError.message);
      }
    } finally {
      setIsRestoringSession(false);
    }
  }, []);

  const acceptChallenge = useCallback((value: AdminAuthChallenge) => {
    setAdminAuthChallenge(value);
    clearAdminAuthSession();
    setRestorationError(null);
  }, []);

  const signIn = useCallback(
    async (data: { email: string; password: string }) => {
      acceptChallenge(await adminAuthService.login(data));
    },
    [acceptChallenge]
  );

  const register = useCallback(
    async (data: {
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => {
      acceptChallenge(await adminAuthService.register(data));
    },
    [acceptChallenge]
  );

  const signInWithGoogle = useCallback(
    async (idToken: string) => {
      acceptChallenge(await adminAuthService.googleSignIn(idToken));
    },
    [acceptChallenge]
  );

  const verifyOtp = useCallback(
    async (data: { challengeToken: string; otp: string }) => {
      const result = await adminAuthService.verifyOtp(data);
      if ('accessToken' in result) {
        setAdminAuthSession(result);
        setAdminAuthChallenge(null);
        return result;
      }
      setAdminAuthChallenge(null);
      return result;
    },
    []
  );

  const resendOtp = useCallback(
    async (data: {
      challengeToken: string;
      purpose: 'registration' | 'login';
    }) => {
      await adminAuthService.resendOtp(data);
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      await adminAuthService.logout();
    } finally {
      clearAdminAuthSession();
      setAdminAuthChallenge(null);
    }
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      challenge,
      isRestoringSession,
      restorationError,
      retrySessionRestore,
      signIn,
      signInWithGoogle,
      register,
      verifyOtp,
      resendOtp,
      signOut,
    }),
    [
      session,
      challenge,
      isRestoringSession,
      restorationError,
      retrySessionRestore,
      signIn,
      signInWithGoogle,
      register,
      verifyOtp,
      resendOtp,
      signOut,
    ]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const value = useContext(AdminAuthContext);
  if (!value) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return value;
}
