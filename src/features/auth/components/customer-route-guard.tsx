'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '../auth-provider';

export function CustomerRouteGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { customer, isRestoringSession } = useAuth();

  useEffect(() => {
    if (!isRestoringSession && !customer) {
      router.replace('/login');
    }
  }, [customer, isRestoringSession, router]);

  if (isRestoringSession || !customer) {
    return (
      <p role="status" aria-live="polite" className="p-6 text-center">
        {isRestoringSession ? 'Restoring your session…' : 'Redirecting to sign in…'}
      </p>
    );
  }

  return children;
}
