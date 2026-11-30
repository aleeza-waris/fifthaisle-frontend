
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

type AdminChallenge = {
  challengeToken: string;
  requiresTotpSetup: boolean;
  administrator: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    permissions: string[];
  };
};

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  auth: {
    session: null,
    challenge: null as AdminChallenge | null,
    isRestoringSession: false,
    restorationError: null,
    signIn: vi.fn(),
    signInWithGoogle: vi.fn(),
    enrollTotp: vi.fn(),
    verifyTotp: vi.fn(),
    beginRecovery: vi.fn(),
    signOut: vi.fn(),
  },
  customerSignInWithGoogle: vi.fn(),
  createAdminTotpSetup: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }));
vi.mock('@/features/admin-auth/admin-auth-provider', () => ({
  useAdminAuth: () => mocks.auth,
}));
vi.mock('@/features/admin-auth/admin-setup', () => ({
  createAdminTotpSetup: mocks.createAdminTotpSetup,
}));
vi.mock('@/features/auth/auth-provider', () => ({
  useAuth: () => ({
    restorationError: null,
    signInWithGoogle: mocks.customerSignInWithGoogle,
  }),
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
      onClick={() => onSuccess({ credential: 'admin-google-token' })}
    >
      Continue with Google
    </button>
  ),
}));

import AdminLoginPage from '@/app/admin/login/page';
import AdminVerifyPage from '@/app/admin/verify/page';

afterEach(() => {
  vi.clearAllMocks();
  mocks.auth.session = null;
  mocks.auth.challenge = null;
  mocks.auth.isRestoringSession = false;
  mocks.auth.restorationError = null;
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

describe('administrator authentication experience', () => {
  it('uses the separate admin Google flow and routes to mandatory verification', async () => {
    mockGoogleButtonWidth(320);
    mocks.auth.signInWithGoogle.mockResolvedValue(undefined);
    render(<AdminLoginPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Continue with Google' }));
    await waitFor(() => {
      expect(mocks.auth.signInWithGoogle).toHaveBeenCalledWith('admin-google-token');
      expect(mocks.router.replace).toHaveBeenCalledWith('/admin/verify');
    });
    expect(mocks.customerSignInWithGoogle).not.toHaveBeenCalled();
  });

  it('requires an authenticator code and can enter the separate recovery flow', async () => {
    mocks.auth.challenge = {
      challengeToken: 'primary-auth-challenge',
      requiresTotpSetup: false,
      administrator: {
        id: 'admin-1',
        fullName: 'Administrator',
        email: 'admin@example.com',
        role: 'administrator',
        permissions: [],
      },
    };
    mocks.auth.verifyTotp.mockResolvedValue(undefined);
    mocks.auth.beginRecovery.mockResolvedValue(undefined);
    render(<AdminVerifyPage />);

    fireEvent.change(await screen.findByLabelText('Authenticator code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));
    await waitFor(() => {
      expect(mocks.auth.verifyTotp).toHaveBeenCalledWith({
        challengeToken: 'primary-auth-challenge',
        code: '123456',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Use a recovery code' }));
    fireEvent.change(screen.getByLabelText('One-time recovery code'), {
      target: { value: 'ABCD-EFGH-IJKL-MNOP-QRST' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue recovery' }));
    await waitFor(() => {
      expect(mocks.auth.beginRecovery).toHaveBeenCalledWith({
        challengeToken: 'primary-auth-challenge',
        recoveryCode: 'ABCD-EFGH-IJKL-MNOP-QRST',
      });
    });
  });

  it('shows recovery codes during first-time setup and verifies TOTP before proceeding', async () => {
    mocks.auth.challenge = {
      challengeToken: 'enrollment-challenge',
      requiresTotpSetup: true,
      administrator: {
        id: 'admin-1',
        fullName: 'Administrator',
        email: 'admin@example.com',
        role: 'administrator',
        permissions: [],
      },
    };
    mocks.createAdminTotpSetup.mockResolvedValue({
      secret: 'A'.repeat(32),
      recoveryCodes: ['ABCD-EFGH-IJKL-MNOP-QRST'],
      recoveryCodeHashes: ['a'.repeat(64)],
      authenticatorUri: 'otpauth://totp/FifthAisle:admin@example.com',
    });
    mocks.auth.enrollTotp.mockResolvedValue({ enrollmentStarted: true });
    mocks.auth.verifyTotp.mockResolvedValue(undefined);
    render(<AdminVerifyPage />);

    expect(await screen.findByText('ABCD-EFGH-IJKL-MNOP-QRST')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'I saved my recovery codes' }));
    await waitFor(() =>
      expect(mocks.auth.enrollTotp).toHaveBeenCalledWith({
        challengeToken: 'enrollment-challenge',
        secret: 'A'.repeat(32),
        recoveryCodeHashes: ['a'.repeat(64)],
      })
    );
    fireEvent.change(await screen.findByLabelText('Authenticator code'), {
      target: { value: '654321' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and finish setup' }));
    await waitFor(() =>
      expect(mocks.auth.verifyTotp).toHaveBeenCalledWith({
        challengeToken: 'enrollment-challenge',
        code: '654321',
      })
    );
    expect(mocks.router.replace).toHaveBeenCalledWith('/admin');
  });
});
