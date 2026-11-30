'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Form, Input } from 'antd';
import { useEffect, useState } from 'react';

import { AuthPageLayout } from '@/features/auth/components/auth-page-layout';
import { useAdminAuth } from '@/features/admin-auth/admin-auth-provider';
import { normalizeApiError } from '@/lib/api/api-error';

export default function AdminVerifyPage() {
  const router = useRouter();
  const { challenge, isRestoringSession, session, verifyOtp, resendOtp } = useAdminAuth();
  const [otp, setOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isRestoringSession && !challenge && !session) {
      router.replace('/admin/login');
    } else if (session) {
      router.replace('/admin');
    }
  }, [challenge, isRestoringSession, router, session]);

  async function submit() {
    if (!challenge || otp.length !== 6) return;
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await verifyOtp({
        challengeToken: challenge.challengeToken,
        otp,
      });
      if ('purpose' in result) {
        router.replace('/admin/login');
      } else {
        router.replace('/admin');
      }
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resend() {
    if (!challenge) return;
    setErrorMessage(null);
    setResendMessage(null);
    try {
      await resendOtp({
        challengeToken: challenge.challengeToken,
        purpose: challenge.purpose,
      });
      setResendMessage('A new verification code was sent.');
    } catch (error) {
      setErrorMessage(normalizeApiError(error).message);
    }
  }

  if (isRestoringSession || !challenge) {
    return <p className="p-8 text-center">Preparing administrator verification…</p>;
  }

  return (
    <AuthPageLayout showRestorationError={false}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Administrator verification
      </p>
      <h1 className="mb-2 text-3xl font-black">
        {challenge.purpose === 'registration' ? 'Verify registration' : 'Verify login'}
      </h1>
      <p className="mb-6 text-[var(--fifthaisle-muted)]">
        Enter the 6-digit code sent to {challenge.email}.
      </p>
      {errorMessage && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}
      {resendMessage && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">
          {resendMessage}
        </p>
      )}
      <Form layout="vertical" onFinish={submit}>
        <Form.Item label="Verification code" required>
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={isSubmitting}
          disabled={otp.length !== 6}
          className="h-11 w-full"
        >
          Verify code
        </Button>
      </Form>
      <Button type="link" className="mt-3 w-full" onClick={() => void resend()}>
        Resend code
      </Button>
      <p className="mt-4 text-center text-sm">
        <Link href="/admin/login" className="font-semibold text-[var(--fifthaisle-coral)]">
          Back to administrator login
        </Link>
      </p>
    </AuthPageLayout>
  );
}
