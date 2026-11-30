'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Divider, Form } from 'antd';
import { FormProvider } from 'react-hook-form';
import { useEffect, useState } from 'react';

import { FormTextField } from '@/components/ui/form-text-field';
import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { AuthPasswordField } from '@/features/auth/components/auth-password-field';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';
import {
  adminLoginSchema,
  type AdminLoginFormValues,
} from '@/features/admin-auth/schemas/admin-auth.schema';
import { useAdminAuth } from '@/features/admin-auth/admin-auth-provider';

export default function AdminLoginPage() {
  const router = useRouter();
  const {
    challenge,
    isRestoringSession,
    restorationError,
    retrySessionRestore,
    session,
    signIn,
    signInWithGoogle,
  } = useAdminAuth();
  const form = useZodForm(adminLoginSchema, { email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      router.replace('/admin');
    } else if (challenge) {
      router.replace('/admin/verify');
    }
  }, [challenge, router, session]);

  async function submit(values: AdminLoginFormValues) {
    setErrorMessage(null);
    try {
      await signIn(values);
      router.replace('/admin/verify');
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  if (isRestoringSession) {
    return <p className="p-8 text-center">Restoring administrator session…</p>;
  }

  return (
    <AuthPageLayout showRestorationError={false}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Administrator access
      </p>
      <h1 className="mb-2 text-3xl font-black">Administrator sign in</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">
        Complete two-step verification to access administrator tools.
      </p>

      {(errorMessage || restorationError) && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          <p role="alert">{errorMessage || restorationError}</p>
          {restorationError && (
            <Button
              type="link"
              disabled={isRestoringSession}
              className="px-0 font-semibold"
              onClick={() => void retrySessionRestore()}
            >
              {isRestoringSession ? 'Retrying…' : 'Try restoring your session'}
            </Button>
          )}
        </div>
      )}

      <FormProvider {...form}>
        <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
          <FormTextField<AdminLoginFormValues>
            name="email"
            label="Administrator email"
            placeholder="admin@example.com"
            autoComplete="username"
            required
          />
          <AuthPasswordField<AdminLoginFormValues>
            name="password"
            label="Password"
            autoComplete="current-password"
            required
          />
          <Button
            type="primary"
            htmlType="submit"
            loading={form.formState.isSubmitting}
            className="h-11 w-full"
          >
            Continue
          </Button>
        </Form>
      </FormProvider>

      <Divider plain>or</Divider>
      <GoogleSignInButton
        onGoogleToken={signInWithGoogle}
        onAuthenticated={() => router.replace('/admin/verify')}
        onError={setErrorMessage}
      />
      <p className="mt-6 text-center text-sm text-[var(--fifthaisle-muted)]">
        Need an administrator account?{' '}
        <Link href="/admin/register" className="font-semibold text-[var(--fifthaisle-coral)]">
          Register here
        </Link>
      </p>
      <p className="mt-6 text-center text-sm text-[var(--fifthaisle-muted)]">
        Customer?{' '}
        <Link href="/login" className="font-semibold text-[var(--fifthaisle-coral)]">
          Go to customer sign in
        </Link>
      </p>
    </AuthPageLayout>
  );
}
