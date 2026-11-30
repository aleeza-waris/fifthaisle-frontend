'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Form } from 'antd';
import { FormProvider } from 'react-hook-form';
import { useState } from 'react';

import { FormTextField } from '@/components/ui/form-text-field';
import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { AuthPasswordField } from '@/features/auth/components/auth-password-field';
import { useAdminAuth } from '@/features/admin-auth/admin-auth-provider';
import { adminRegisterSchema, type AdminRegisterFormValues } from '@/features/admin-auth/schemas/admin-auth.schema';
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';

export default function AdminRegisterPage() {
  const router = useRouter();
  const { register } = useAdminAuth();
  const form = useZodForm(adminRegisterSchema, {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submit(values: AdminRegisterFormValues) {
    setErrorMessage(null);
    try {
      await register(values);
      router.replace('/admin/verify');
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  return (
    <AuthPageLayout showRestorationError={false}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Administrator registration
      </p>
      <h1 className="mb-2 text-3xl font-black">Create an administrator account</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">
        Verify your email before your administrator account becomes active.
      </p>
      {errorMessage && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}
      <FormProvider {...form}>
        <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
          <FormTextField<AdminRegisterFormValues> name="fullName" label="Full name" autoComplete="name" required />
          <FormTextField<AdminRegisterFormValues> name="email" label="Email" autoComplete="email" required />
          <AuthPasswordField<AdminRegisterFormValues> name="password" label="Password" autoComplete="new-password" required />
          <AuthPasswordField<AdminRegisterFormValues> name="confirmPassword" label="Confirm password" autoComplete="new-password" required />
          <Button type="primary" htmlType="submit" loading={form.formState.isSubmitting} className="h-11 w-full">
            Create account
          </Button>
        </Form>
      </FormProvider>
      <p className="mt-6 text-center text-sm">
        Already an administrator?{' '}
        <Link href="/admin/login" className="font-semibold text-[var(--fifthaisle-coral)]">
          Sign in
        </Link>
      </p>
    </AuthPageLayout>
  );
}
