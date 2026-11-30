import { EmailRequestForm } from '@/features/auth/components/email-request-form';

export default function ForgotPasswordPage() {
  return (
    <EmailRequestForm
      heading="Forgot your password?"
      description="Enter the email address associated with your account. If it is eligible, we’ll send a reset link."
      submitLabel="Send reset link"
      requestType="forgot-password"
    />
  );
}
