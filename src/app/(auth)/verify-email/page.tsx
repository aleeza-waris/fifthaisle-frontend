'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { authService } from '@/features/auth/services/auth.service';
import { normalizeApiError } from '@/lib/api/api-error';

type VerificationState = 'loading' | 'success' | 'invalid' | 'error';

export default function VerifyEmailPage() {
  const [state, setState] = useState<VerificationState>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;

    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    window.history.replaceState(null, '', window.location.pathname);

    if (!token) {
      setState('invalid');
      return;
    }

    authService
      .verifyEmail(token)
      .then(() => setState('success'))
      .catch((error: unknown) => {
        const normalizedError = normalizeApiError(error);
        setErrorMessage(normalizedError.message);
        setState(normalizedError.code === 'VERIFICATION_TOKEN_INVALID' ? 'invalid' : 'error');
      });
  }, []);

  return (
    <AuthPageLayout>
      <h1 className="mb-2 text-3xl font-black">Verify your email</h1>
      {state === 'loading' && (
        <p
          role="status"
          className="rounded-xl bg-[var(--fifthaisle-light-grey)] p-4 text-sm text-[var(--fifthaisle-muted)]"
        >
          Verifying your link…
        </p>
      )}
      {state === 'success' && (
        <div role="status" className="rounded-xl bg-green-50 p-4 text-green-900">
          <p className="mb-4">
            Your email is verified. You can now sign in.
          </p>
          <Link href="/login" className="font-semibold text-[var(--fifthaisle-coral)]">
            Continue to sign in
          </Link>
        </div>
      )}
      {state === 'invalid' && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
          <p className="mb-4">
            {errorMessage || 'This verification link is missing or is no longer valid.'}
          </p>
          <Link href="/resend-verification" className="font-semibold text-[var(--fifthaisle-coral)]">
            Request a new link
          </Link>
        </div>
      )}
      {state === 'error' && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
          <p className="mb-4">
            {errorMessage || 'We could not verify this email. Please try again.'}
          </p>
          <Link href="/resend-verification" className="font-semibold text-[var(--fifthaisle-coral)]">
            Request a new link
          </Link>
        </div>
      )}
    </AuthPageLayout>
  );
}
