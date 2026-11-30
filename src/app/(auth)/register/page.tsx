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
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';
import { authService } from '@/features/auth/services/auth.service';
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas/auth.schema';

export default function RegisterPage() {
  const router = useRouter();
  const form = useZodForm(registerSchema, {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function submit(values: RegisterFormValues) {
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const result = await authService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      setSuccessMessage(result.message);
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  return (
    <AuthPageLayout>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Customer account
      </p>
      <h1 className="mb-2 text-3xl font-black">Create your account</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">
        We&apos;ll email you a link to verify your address.
      </p>
      {errorMessage && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{errorMessage}</p>}
{successMessage && (
  <div role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">
    {successMessage}{' '}
    <Link href="/resend-verification" className="font-semibold underline">
      Request another verification email
    </Link>
  </div>
)}

      <FormProvider {...form}>
        <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
          <FormTextField<RegisterFormValues>
            name="fullName"
            label="Full name"
            autoComplete="name"
            required
          />
          <FormTextField<RegisterFormValues>
            name="email"
            label="Email"
            autoComplete="email"
            required
          />
          <AuthPasswordField<RegisterFormValues>
            name="password"
            label="Password"
            autoComplete="new-password"
            required
          />
          <AuthPasswordField<RegisterFormValues>
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
            required
          />
          <Button
            type="primary"
            htmlType="submit"
            loading={form.formState.isSubmitting}
            className="h-11 w-full"
          >
            Create account
          </Button>
        </Form>
      </FormProvider>

      <Divider plain>or</Divider>
      <GoogleSignInButton
        onAuthenticated={() => router.replace('/')}
        onError={setErrorMessage}
      />
      <p className="mt-6 text-center text-sm text-[var(--fifthaisle-muted)]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[var(--fifthaisle-coral)]">
          Sign in
        </Link>
      </p>
    </AuthPageLayout>
  );
}
