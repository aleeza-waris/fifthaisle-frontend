
import { EmailRequestForm } from '@/features/auth/components/email-request-form';

export default function ResendVerificationPage() {
  return (
    <EmailRequestForm
      heading="Resend verification email"
      description="Enter your email address and we’ll send a new verification link if your account needs one."
      submitLabel="Send verification link"
      requestType="resend-verification"
    />
  );
}

