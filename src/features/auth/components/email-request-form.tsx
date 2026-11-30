
'use client';

import Link from 'next/link';
import { Button, Form } from 'antd';
import { FormProvider } from 'react-hook-form';
import { useState } from 'react';

import { FormTextField } from '@/components/ui/form-text-field';
import { useZodForm } from '@/hooks/use-zod-form';
import { normalizeApiError } from '@/lib/api/api-error';
import { authService } from '../services/auth.service';
import { emailRequestSchema, type EmailRequestFormValues } from '../schemas/auth.schema';
import { AuthPageLayout } from './auth-page-layout';

type EmailRequestFormProps = {
  heading: string;
  description: string;
  submitLabel: string;
  requestType: 'forgot-password' | 'resend-verification';
  successMessage?: string;
};

export function EmailRequestForm({
  heading,
  description,
  submitLabel,
  requestType,
  successMessage,
}: EmailRequestFormProps) {
  const form = useZodForm(emailRequestSchema, { email: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submit(values: EmailRequestFormValues) {
    setMessage(null);
    setErrorMessage(null);

    try {
      const result =
        requestType === 'forgot-password'
          ? await authService.forgotPassword(values.email)
          : await authService.resendVerification(values.email);

      setMessage(successMessage || result.message);
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  return (
    <AuthPageLayout>
      <h1 className="mb-2 text-3xl font-black">{heading}</h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">{description}</p>

      {message && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">
          {message}
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}

      <FormProvider {...form}>
        <Form layout="vertical" onFinish={form.handleSubmit(submit)} requiredMark={false}>
          <FormTextField<EmailRequestFormValues>
            name="email"
            label="Email"
            autoComplete="email"
            required
          />

          <Button
            type="primary"
            htmlType="submit"
            loading={form.formState.isSubmitting}
            className="h-11 w-full"
          >
            {submitLabel}
          </Button>
        </Form>
      </FormProvider>

      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-[var(--fifthaisle-coral)]">
          Return to sign in
        </Link>
      </p>
    </AuthPageLayout>
  );
}
