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
import { usePathname } from 'next/navigation';

import {
  isDefinitiveSessionFailure,
  normalizeApiError,
} from '@/lib/api/api-error';
import {
  clearAuthSession,
  getAuthSession,
  setAuthSession,
  subscribeToAuthSession,
} from './auth-session';
import { authService } from './services/auth.service';
import type { AuthSessionState, CustomerAccount } from './types/auth';

type AuthContextValue = {
  customer: CustomerAccount | null;
  isRestoringSession: boolean;
  restorationError: string | null;
  retrySessionRestore: () => Promise<void>;
  signIn: (data: { email: string; password: string }) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const emptySession: AuthSessionState = {
  accessToken: null,
  csrfToken: null,
  customer: null,
};
let sessionRestoration: Promise<void> | null = null;

function restoreBrowserSession() {
  if (!sessionRestoration) {
    sessionRestoration = (async () => {
      const csrfToken = await authService.restoreCsrfToken();
      if (csrfToken) {
        setAuthSession(await authService.refresh());
      } else {
        clearAuthSession();
      }
    })().finally(() => {
      sessionRestoration = null;
    });
  }
  return sessionRestoration;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const session = useSyncExternalStore(
    subscribeToAuthSession,
    getAuthSession,
    () => emptySession
  );
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [restorationError, setRestorationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (isAdminRoute) {
      setRestorationError(null);
      setIsRestoringSession(false);
      return () => {
        active = false;
      };
    }

    setIsRestoringSession(true);
    void restoreBrowserSession()
      .then(() => {
        if (active) {
          setRestorationError(null);
        }
      })
      .catch((error: unknown) => {
        const normalizedError = normalizeApiError(error);
        if (isDefinitiveSessionFailure(normalizedError)) {
          clearAuthSession();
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
  }, [isAdminRoute]);

  const retrySessionRestore = useCallback(async () => {
    if (isAdminRoute) {
      return;
    }

    setIsRestoringSession(true);
    try {
      await restoreBrowserSession();
      setRestorationError(null);
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      if (isDefinitiveSessionFailure(normalizedError)) {
        clearAuthSession();
        setRestorationError(null);
      } else {
        setRestorationError(normalizedError.message);
      }
    } finally {
      setIsRestoringSession(false);
    }
  }, [isAdminRoute]);

  const signIn = useCallback(async (data: { email: string; password: string }) => {
    setAuthSession(await authService.login(data));
    setRestorationError(null);
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string) => {
    setAuthSession(await authService.googleSignIn(idToken));
    setRestorationError(null);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAuthSession();
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      customer: session.customer,
      isRestoringSession,
      restorationError,
      retrySessionRestore,
      signIn,
      signInWithGoogle,
      signOut,
    }),
    [
      isRestoringSession,
      restorationError,
      retrySessionRestore,
      session.customer,
      signIn,
      signInWithGoogle,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
