'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { registerSchema, type RegisterInput } from '@/server/trpc/schemas';
import { trpc } from '@/trpc/client';

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (result) => {
      console.log('[Register] Success:', result);
      setSuccess(true);
      // Redirect to login after 2 seconds (email verification disabled for development)
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    },
    onError: (err) => {
      console.error('[Register] Error:', err);
      setError(err.message || 'Registration failed');
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    console.log('[Register] Submitting:', { email: data.email, name: data.name });
    setError('');
    registerMutation.mutate(data);
  };

  if (success) {
    return (
      <div className="w-full max-w-md">
        <div className="rounded-lg border p-6 text-center">
          <h2 className="text-xl font-bold text-green-600">Success!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Account created! Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-lg border p-6">
        <h1 className="text-2xl font-bold">Sign Up</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {error && (
            <div className="rounded bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              className="mt-1"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              Name (optional)
            </label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              {...register('name')}
              className="mt-1"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className="mt-1"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              At least 8 characters with uppercase, lowercase, and numbers
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={registerMutation.isLoading}>
            {registerMutation.isLoading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm">
          Already have an account?{' '}
          <a href="/login" className="font-medium text-primary hover:underline">
            Login
          </a>
        </div>
      </div>
    </div>
  );
}
