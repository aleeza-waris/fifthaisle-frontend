
'use client';

import { GoogleLogin, GoogleOAuthProvider, type CredentialResponse } from '@react-oauth/google';
import { useEffect, useRef, useState } from 'react';

import { normalizeApiError } from '@/lib/api/api-error';
import { useAuth } from '../auth-provider';

type GoogleSignInButtonProps = {
  onGoogleToken?: (idToken: string) => Promise<void>;
  onAuthenticated?: () => void;
  onError: (message: string) => void;
};

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || '';
const minimumGoogleButtonWidth = 200;
const maximumGoogleButtonWidth = 400;

export function GoogleSignInButton({
  onGoogleToken,
  onAuthenticated,
  onError,
}: GoogleSignInButtonProps) {
  const { signInWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [buttonWidth, setButtonWidth] = useState<number | null>(null);
  const buttonContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = buttonContainerRef.current;
    if (!container) {
      return;
    }

    const updateButtonWidth = (width: number) => {
      if (width > 0) {
        setButtonWidth(
          Math.min(maximumGoogleButtonWidth, Math.max(minimumGoogleButtonWidth, Math.floor(width)))
        );
      }
    };

    if (typeof ResizeObserver === 'undefined') {
      const updateFromLayout = () => updateButtonWidth(container.getBoundingClientRect().width);
      updateFromLayout();
      window.addEventListener('resize', updateFromLayout);
      return () => window.removeEventListener('resize', updateFromLayout);
    }

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width !== undefined) {
        updateButtonWidth(width);
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  async function handleCredential(response: CredentialResponse) {
    if (!response.credential) {
      onError('Google did not return an identity token. Please try again.');
      return;
    }

    setIsLoading(true);

    try {
      if (onGoogleToken) {
        await onGoogleToken(response.credential);
      } else {
        await signInWithGoogle(response.credential);
      }
      onAuthenticated?.();
    } catch (error) {
      onError(normalizeApiError(error).message);
    } finally {
      setIsLoading(false);
    }
  }

  if (!googleClientId) {
    return (
      <p role="status" className="text-sm text-[var(--fifthaisle-muted)]">
        Google sign-in is unavailable until its public client ID is configured.
      </p>
    );
  }

  return (
    <div
      aria-busy={isLoading}
      className={`w-full${isLoading ? ' pointer-events-none opacity-60' : ''}`}
    >
      <div ref={buttonContainerRef} className="min-h-10 w-full">
        {buttonWidth !== null && (
          <GoogleOAuthProvider clientId={googleClientId}>
            <GoogleLogin
              key={buttonWidth}
              onSuccess={(response) => void handleCredential(response)}
              onError={() => onError('Google sign-in could not be completed. Please try again.')}
              text="continue_with"
              shape="pill"
              width={buttonWidth}
              useOneTap={false}
            />
          </GoogleOAuthProvider>
        )}
      </div>
    </div>
  );
}
