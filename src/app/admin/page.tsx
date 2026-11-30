'use client';

import { useRouter } from 'next/navigation';
import { Button } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { useAdminAuth } from '@/features/admin-auth/admin-auth-provider';
import { normalizeApiError } from '@/lib/api/api-error';

export default function AdminHomePage() {
  const router = useRouter();
  const { isRestoringSession, session, signOut } = useAdminAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const logoutUnconfirmed = useRef(false);
  const logoutAttemptInProgress = useRef(false);

  useEffect(() => {
    if (
      !isRestoringSession &&
      !session &&
      !logoutAttemptInProgress.current &&
      !logoutUnconfirmed.current
    ) {
      router.replace('/admin/login');
    }
  }, [isRestoringSession, router, session]);

  async function handleSignOut() {
    if (isSigningOut) {
      return;
    }
    setLogoutError(null);
    logoutUnconfirmed.current = false;
    logoutAttemptInProgress.current = true;
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      logoutUnconfirmed.current = true;
      setLogoutError(
        `You are signed out in this tab, but server-side logout could not be confirmed. ${normalizeApiError(error).message}`
      );
      return;
    } finally {
      logoutAttemptInProgress.current = false;
      setIsSigningOut(false);
    }
    router.replace('/admin/login');
  }

  if (logoutError) {
    return (
      <AuthPageLayout showRestorationError={false}>
        <h1 className="mb-3 text-2xl font-black">Sign-out status</h1>
        <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {logoutError}
        </p>
        <Button className="h-11 w-full" onClick={() => router.replace('/admin/login')}>
          Continue to administrator sign in
        </Button>
      </AuthPageLayout>
    );
  }

  if (isRestoringSession || !session) {
    return <p className="p-8 text-center">Restoring administrator session…</p>;
  }

  return (
    <AuthPageLayout showRestorationError={false}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Administrator access
      </p>
      <h1 className="mb-2 text-3xl font-black">You&apos;re signed in</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">
        {session.administrator.fullName} · {session.administrator.email}
      </p>
      <Button
        type="primary"
        className="h-11 w-full"
        loading={isSigningOut}
        onClick={() => void handleSignOut()}
      >
        Sign out
      </Button>
    </AuthPageLayout>
  );
}
