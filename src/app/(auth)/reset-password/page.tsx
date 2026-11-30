'use client';

import Link from 'next/link';
import { Button, Form } from 'antd';
import { FormProvider } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';

import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { AuthPasswordField } from '@/features/auth/components/auth-password-field';
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';
import { authService } from '@/features/auth/services/auth.service';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/features/auth/schemas/auth.schema';

export default function ResetPasswordPage() {
  const form = useZodForm(resetPasswordSchema, { password: '', confirmPassword: '' });
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'success' | 'invalid'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    const resetToken = new URLSearchParams(window.location.hash.slice(1)).get('token');
    window.history.replaceState(null, '', window.location.pathname);
    setToken(resetToken);
    setStatus(resetToken ? 'ready' : 'invalid');
  }, []);

  async function submit(values: ResetPasswordFormValues) {
    if (!token) {
      setStatus('invalid');
      return;
    }

    setErrorMessage(null);
    try {
      await authService.resetPassword(token, values.password);
      setToken(null);
      setStatus('success');
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      setErrorMessage(normalizedError.message);
      setStatus(
        normalizedError.code === 'PASSWORD_RESET_TOKEN_INVALID' ? 'invalid' : 'ready'
      );
    }
  }

  return (
    <AuthPageLayout>
      <h1 className="mb-2 text-3xl font-black">Reset your password</h1>
      {status === 'loading' && (
        <p
          role="status"
          className="rounded-xl bg-[var(--fifthaisle-light-grey)] p-4 text-sm text-[var(--fifthaisle-muted)]"
        >
          Checking your reset link…
        </p>
      )}
      {status === 'ready' && (
        <>
          <p className="mb-6 text-[var(--fifthaisle-muted)]">Choose a new password for your account.</p>
          {errorMessage && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {errorMessage}
            </p>
          )}
          <FormProvider {...form}>
            <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
              <AuthPasswordField<ResetPasswordFormValues>
                name="password"
                label="New password"
                autoComplete="new-password"
                required
              />
              <AuthPasswordField<ResetPasswordFormValues>
                name="confirmPassword"
                label="Confirm new password"
                autoComplete="new-password"
                required
              />
              <Button
                type="primary"
                htmlType="submit"
                loading={form.formState.isSubmitting}
                className="h-11 w-full"
              >
                Save new password
              </Button>
            </Form>
          </FormProvider>
        </>
      )}
      {status === 'success' && (
        <div role="status" className="rounded-xl bg-green-50 p-4 text-green-900">
          <p className="mb-4">
            Your password has been changed. Sign in with your new password.
          </p>
          <Link href="/login" className="font-semibold text-[var(--fifthaisle-coral)]">
            Return to sign in
          </Link>
        </div>
      )}
      {status === 'invalid' && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
          <p className="mb-4">
            {errorMessage || 'This reset link is invalid, expired, or already used.'}
          </p>
          <Link href="/forgot-password" className="font-semibold text-[var(--fifthaisle-coral)]">
            Request another reset link
          </Link>
        </div>
      )}
    </AuthPageLayout>
  );
}
