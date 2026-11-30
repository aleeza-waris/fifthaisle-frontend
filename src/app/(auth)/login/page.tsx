'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Divider, Form } from 'antd';
import { FormProvider } from 'react-hook-form';
import { useState } from 'react';

import { FormTextField } from '@/components/ui/form-text-field';
import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { AuthPasswordField } from '@/features/auth/components/auth-password-field';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { useAuth } from '@/features/auth/auth-provider';
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/auth.schema';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const form = useZodForm(loginSchema, { email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submit(values: LoginFormValues) {
    setErrorMessage(null);
    try {
      await signIn(values);
      router.replace('/');
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  return (
    <AuthPageLayout>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Customer account
      </p>
      <h1 className="mb-2 text-3xl font-black">Welcome back</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">Sign in to continue to FifthAisle.</p>

      {errorMessage && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {errorMessage}{' '}
          {errorMessage.toLowerCase().includes('verify') && (
            <Link href="/resend-verification" className="font-semibold underline">
              Resend verification
            </Link>
          )}
        </p>
      )}

      <FormProvider {...form}>
        <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
          <FormTextField<LoginFormValues>
            name="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <AuthPasswordField<LoginFormValues>
            name="password"
            label="Password"
            autoComplete="current-password"
            required
          />
          <div className="-mt-2 mb-5 text-right text-sm">
            <Link href="/forgot-password" className="font-semibold text-[var(--fifthaisle-coral)]">
              Forgot password?
            </Link>
          </div>
          <Button
            type="primary"
            htmlType="submit"
            loading={form.formState.isSubmitting}
            className="h-11 w-full"
          >
            Sign in
          </Button>
        </Form>
      </FormProvider>

      <Divider plain>or</Divider>
      <GoogleSignInButton
        onAuthenticated={() => router.replace('/')}
        onError={setErrorMessage}
      />
      <p className="mt-6 text-center text-sm text-[var(--fifthaisle-muted)]">
        New to FifthAisle?{' '}
        <Link href="/register" className="font-semibold text-[var(--fifthaisle-coral)]">
          Create an account
        </Link>
      </p>
    </AuthPageLayout>
  );
}
