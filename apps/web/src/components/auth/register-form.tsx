'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
      <div className="w-full max-w-md animate-scale-in">
        <div className="glass rounded-3xl p-8 shadow-soft-lg text-center">
          {/* Success animation */}
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-nature-300 to-nature-500 text-white text-4xl animate-bounce-soft">
              🌱
            </div>
          </div>

          <h2 className="text-2xl font-display font-bold text-gray-900">
            Welcome to Zhero!
          </h2>
          <p className="mt-3 text-gray-600">
            Your account has been created successfully.
          </p>

          {/* Animated progress */}
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-nature-600">
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Redirecting to login...</span>
          </div>

          {/* Decorative confetti */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 text-2xl animate-float">✨</div>
            <div className="absolute top-1/3 right-1/4 text-2xl animate-float-delayed">🌟</div>
            <div className="absolute bottom-1/3 left-1/3 text-2xl animate-float">💫</div>
            <div className="absolute bottom-1/4 right-1/3 text-2xl animate-float-delayed">🎉</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md animate-scale-in">
      {/* Glass card */}
      <div className="glass rounded-3xl p-8 shadow-soft-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Start your journey
          </h1>
          <p className="mt-2 text-gray-600">
            Create your account and grow your garden
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Error message */}
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-600 animate-slide-down">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Email field */}
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 bg-white/70 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:border-sunset-400 focus:ring-4 focus:ring-sunset-100 transition-all duration-200 outline-none"
              />
            </div>
            {errors.email && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <span>•</span>
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Name field */}
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Your name
              <span className="text-gray-400 font-normal ml-1">(optional)</span>
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                {...register('name')}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 bg-white/70 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:border-sunset-400 focus:ring-4 focus:ring-sunset-100 transition-all duration-200 outline-none"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 bg-white/70 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:border-sunset-400 focus:ring-4 focus:ring-sunset-100 transition-all duration-200 outline-none"
              />
            </div>
            {errors.password && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <span>•</span>
                {errors.password.message}
              </p>
            )}
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <span className="text-sunset-500">💡</span>
              At least 8 characters with uppercase, lowercase, and numbers
            </p>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="relative w-full py-4 rounded-xl font-semibold text-white overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 mt-2"
          >
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-nature-500 via-nature-400 to-nature-300 transition-transform duration-300 group-hover:scale-105" />

            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

            {/* Button content */}
            <span className="relative flex items-center justify-center gap-2">
              {registerMutation.isPending ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Plant your first seed</span>
                  <span className="text-lg group-hover:animate-bounce-soft">🌱</span>
                </>
              )}
            </span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white/80 text-gray-500">Already have an account?</span>
          </div>
        </div>

        {/* Login link */}
        <Link
          href="/login"
          className="block w-full py-3.5 rounded-xl font-medium text-center text-sunset-600 bg-sunset-50 hover:bg-sunset-100 border-2 border-sunset-200 hover:border-sunset-300 transition-all duration-200"
        >
          Sign in instead
        </Link>
      </div>
    </div>
  );
}
