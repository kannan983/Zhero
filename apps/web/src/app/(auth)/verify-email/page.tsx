'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { trpc } from '@/trpc/client';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const [status, setStatus] = useState<'pending' | 'verifying' | 'success' | 'error'>(
    'pending'
  );
  const [message, setMessage] = useState('');

  const verifyMutation = trpc.auth.verifyEmail.useMutation({
    onSuccess: (result) => {
      console.log('[VerifyEmail] Success:', result);
      setStatus('success');
      setMessage(result.message);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    },
    onError: (err) => {
      console.error('[VerifyEmail] Error:', err);
      setStatus('error');
      setMessage(err.message || 'Failed to verify email');
    },
  });

  const resendMutation = trpc.auth.resendVerification.useMutation({
    onSuccess: (result) => {
      console.log('[ResendVerification] Success:', result);
      setMessage(result.message);
    },
    onError: (err) => {
      console.error('[ResendVerification] Error:', err);
      setMessage(err.message || 'Failed to resend verification');
    },
  });

  useEffect(() => {
    if (token && status === 'pending') {
      console.log('[VerifyEmail] Auto-verifying with token');
      setStatus('verifying');
      verifyMutation.mutate({ token });
    }
  }, [token]);

  const handleResend = () => {
    if (!email) return;
    console.log('[ResendVerification] Sending to:', email);
    resendMutation.mutate({ email });
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-lg border p-6 text-center">
        {status === 'verifying' && (
          <>
            <h1 className="text-2xl font-bold">Verifying Email...</h1>
            <p className="mt-2 text-muted-foreground">Please wait</p>
          </>
        )}

        {status === 'success' && (
          <>
            <h1 className="text-2xl font-bold text-green-600">Email Verified!</h1>
            <p className="mt-2 text-muted-foreground">
              {message}. Redirecting to login...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <h1 className="text-2xl font-bold text-destructive">Verification Failed</h1>
            <p className="mt-2 text-muted-foreground">{message}</p>
            {email && (
              <Button
                onClick={handleResend}
                className="mt-4"
                variant="outline"
                disabled={resendMutation.isLoading}
              >
                {resendMutation.isLoading ? 'Sending...' : 'Resend Verification Email'}
              </Button>
            )}
          </>
        )}

        {status === 'pending' && !token && (
          <>
            <h1 className="text-2xl font-bold">Verify Your Email</h1>
            <p className="mt-2 text-muted-foreground">
              Check your inbox for a verification link
            </p>
            {email && (
              <Button
                onClick={handleResend}
                className="mt-4"
                variant="outline"
                disabled={resendMutation.isLoading}
              >
                {resendMutation.isLoading ? 'Sending...' : 'Resend Email'}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
