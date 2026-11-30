import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  authService: {
    forgotPassword: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    restoreCsrfToken: vi.fn(),
    resetPassword: vi.fn(),
    resendVerification: vi.fn(),
    verifyEmail: vi.fn(),
    googleSignIn: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }));
vi.mock('@/features/auth/services/auth.service', () => ({
  authService: mocks.authService,
}));
vi.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => children,
  GoogleLogin: ({
    onSuccess,
    width,
  }: {
    onSuccess: (response: { credential: string }) => void;
    width: number;
  }) => (
    <button
      type="button"
      data-google-button-width={width}
      onClick={() => onSuccess({ credential: 'google-id-token' })}
    >
      Continue with Google
    </button>
  ),
}));

import LoginPage from '@/app/(auth)/login/page';
import RegisterPage from '@/app/(auth)/register/page';
import ForgotPasswordPage from '@/app/(auth)/forgot-password/page';
import ResetPasswordPage from '@/app/(auth)/reset-password/page';
import VerifyEmailPage from '@/app/(auth)/verify-email/page';
import { AuthProvider } from './auth-provider';

function renderWithAuth(ui: React.ReactNode) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}

afterEach(() => {
  vi.clearAllMocks();
  mocks.authService.restoreCsrfToken.mockResolvedValue(null);
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

function mockGoogleButtonWidth(width: number) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly callback: ResizeObserverCallback) {}

      observe(target: Element) {
        this.callback(
          [{ contentRect: { width }, target } as ResizeObserverEntry],
          this as ResizeObserver
        );
      }

      disconnect() {}
      unobserve() {}
    }
  );
}

describe('customer authentication forms', () => {
  it('shows field validation errors before sending a login request', async () => {
    renderWithAuth(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(mocks.authService.login).not.toHaveBeenCalled();
  });

  it('shows safe login errors and supports Google sign-in', async () => {
    mockGoogleButtonWidth(320);
    mocks.authService.login.mockRejectedValue({
      response: {
        status: 401,
        data: { error: { code: 'AUTHENTICATION_FAILED', message: 'Email or password is incorrect.' } },
      },
      isAxiosError: true,
    });
    mocks.authService.googleSignIn.mockResolvedValue({
      accessToken: 'access-token',
      csrfToken: 'csrf-token',
      customer: { id: 'customer-1', fullName: 'Customer', email: 'customer@example.com' },
    });
    renderWithAuth(<LoginPage />);

    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toHaveAttribute(
      'data-google-button-width',
      '320'
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'customer@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'incorrect-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));
    await waitFor(() => expect(mocks.authService.googleSignIn).toHaveBeenCalledWith('google-id-token'));
    expect(mocks.router.replace).toHaveBeenCalledWith('/');
  });

  it('validates password confirmation and reports the generic registration result', async () => {
    mocks.authService.register.mockResolvedValue({
      accepted: true,
      message: 'If an eligible account exists, instructions will be sent to the email address.',
    });
    renderWithAuth(<RegisterPage />);

    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Customer Example' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'customer@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'a-strong-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'a-different-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(mocks.authService.register).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'a-strong-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText(/instructions will be sent/)).toBeInTheDocument();
  });

  it('shows the same password-recovery confirmation without disclosing account existence', async () => {
    mocks.authService.forgotPassword.mockResolvedValue({
      accepted: true,
      message: 'If an eligible account exists, instructions will be sent to the email address.',
    });
    renderWithAuth(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'unknown@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByText(/instructions will be sent/)).toBeInTheDocument();
    expect(mocks.authService.forgotPassword).toHaveBeenCalledWith('unknown@example.com');
  });

  it('does not render a reset form when the link token is missing', async () => {
    window.history.replaceState(null, '', '/reset-password');
    renderWithAuth(<ResetPasswordPage />);

    expect(await screen.findByText('This reset link is invalid, expired, or already used.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save new password' })).not.toBeInTheDocument();
  });

  it('submits the reset token and new password, then directs the customer to sign in', async () => {
    window.history.replaceState(null, '', '/reset-password#token=single-use-reset-token');
    mocks.authService.resetPassword.mockResolvedValue({ changed: true });
    renderWithAuth(<ResetPasswordPage />);

    await screen.findByRole('button', { name: 'Save new password' });
    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'a-new-strong-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'a-new-strong-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));

    expect(await screen.findByText(/Your password has been changed/)).toBeInTheDocument();
    expect(mocks.authService.resetPassword).toHaveBeenCalledWith(
      'single-use-reset-token',
      'a-new-strong-password'
    );
    expect(screen.getByRole('link', { name: 'Return to sign in' })).toHaveAttribute('href', '/login');
  });

  it('shows an invalid-link message when the reset token has expired or was already used', async () => {
    window.history.replaceState(null, '', '/reset-password#token=expired-reset-token');
    mocks.authService.resetPassword.mockRejectedValue({
      response: {
        status: 400,
        data: {
          error: {
            code: 'PASSWORD_RESET_TOKEN_INVALID',
            message: 'This reset link is invalid, expired, or already used.',
          },
        },
      },
      isAxiosError: true,
    });
    renderWithAuth(<ResetPasswordPage />);

    await screen.findByRole('button', { name: 'Save new password' });
    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'a-new-strong-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'a-new-strong-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));

    expect(
      await screen.findByText('This reset link is invalid, expired, or already used.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save new password' })).not.toBeInTheDocument();
  });

  it('verifies the single-use token from the email link and removes it from the URL', async () => {
    window.history.replaceState(null, '', '/verify-email#token=single-use-verification-token');
    mocks.authService.verifyEmail.mockResolvedValue({ verified: true });
    renderWithAuth(<VerifyEmailPage />);

    expect(await screen.findByText(/Your email is verified/)).toBeInTheDocument();
    expect(mocks.authService.verifyEmail).toHaveBeenCalledWith(
      'single-use-verification-token'
    );
    expect(window.location.hash).toBe('');
  });
});
