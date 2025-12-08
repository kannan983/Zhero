'use client';

import React, { memo, useState, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface CompletionModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback to close the modal */
  onClose: () => void;
  /** Callback when countdown is successfully completed */
  onComplete: (password: string) => Promise<void>;
  /** Title of the countdown being completed */
  countdownTitle: string;
  /** Whether the completion is early (before target date) */
  isEarly?: boolean;
  /** Whether there's an error */
  error?: string | null;
  /** Whether the operation is loading */
  isLoading?: boolean;
}

/**
 * CompletionModal Component
 *
 * Modal dialog for confirming countdown completion with password verification.
 * Used when a user wants to mark a countdown as complete.
 *
 * Features:
 * - Password verification for security
 * - Early completion detection
 * - Loading and error states
 * - Accessible with keyboard navigation
 * - Auto-focus on password input
 */
export const CompletionModal = memo(function CompletionModal({
  isOpen,
  onClose,
  onComplete,
  countdownTitle,
  isEarly = false,
  error: externalError,
  isLoading: externalLoading,
}: CompletionModalProps) {
  const [password, setPassword] = useState('');
  const [internalError, setInternalError] = useState<string | null>(null);
  const [internalLoading, setInternalLoading] = useState(false);

  // Use external state if provided, otherwise use internal
  const isLoading = externalLoading ?? internalLoading;
  const error = externalError ?? internalError;

  // Handle form submission
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setInternalError(null);

      if (!password.trim()) {
        setInternalError('Please enter your password');
        return;
      }

      try {
        setInternalLoading(true);
        await onComplete(password);
        // Success - modal will be closed by parent
        setPassword('');
      } catch (err) {
        setInternalError(
          err instanceof Error ? err.message : 'Failed to complete countdown'
        );
      } finally {
        setInternalLoading(false);
      }
    },
    [password, onComplete]
  );

  // Handle modal close
  const handleClose = useCallback(() => {
    if (!isLoading) {
      setPassword('');
      setInternalError(null);
      onClose();
    }
  }, [isLoading, onClose]);

  // Handle open change
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        handleClose();
      }
    },
    [handleClose]
  );

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        {/* Overlay with blur */}
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/60 backdrop-blur-md',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        />

        {/* Content with glass morphism */}
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2',
            'card-glass p-8',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
            'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]'
          )}
          aria-describedby="completion-modal-description"
        >
          {/* Header with icon */}
          <div className="text-center mb-6">
            <div className={cn(
              'inline-flex items-center justify-center w-16 h-16 rounded-2xl text-3xl mb-4 shadow-lg',
              isEarly
                ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                : 'gradient-btn-primary'
            )}>
              {isEarly ? (
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ) : (
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <Dialog.Title className="text-2xl font-bold text-foreground mb-2">
              {isEarly ? 'Complete Early!' : 'Complete Countdown'}
            </Dialog.Title>

            <Dialog.Description
              id="completion-modal-description"
              className="text-sm text-muted-foreground"
            >
              {isEarly ? (
                <>
                  You&apos;re completing{' '}
                  <span className="font-semibold gradient-text">
                    &quot;{countdownTitle}&quot;
                  </span>{' '}
                  ahead of schedule. Nice work!
                </>
              ) : (
                <>
                  Ready to complete{' '}
                  <span className="font-semibold gradient-text">
                    &quot;{countdownTitle}&quot;
                  </span>
                  ?
                </>
              )}
            </Dialog.Description>
          </div>

          {/* Early completion badge */}
          {isEarly && (
            <div className="mb-6 p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                    Early Completion Bonus!
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    You&apos;ll earn extra points for finishing ahead of schedule.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Password input */}
            <div className="mb-5">
              <label
                htmlFor="completion-password"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Enter your password to confirm
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <Input
                  id="completion-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  disabled={isLoading}
                  autoFocus
                  autoComplete="current-password"
                  className={cn(
                    'input-modern pl-12',
                    error && 'border-destructive focus:border-destructive focus:ring-destructive/20'
                  )}
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                className="mb-5 p-4 bg-destructive/10 rounded-xl border border-destructive/20"
                role="alert"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-sm text-destructive font-medium">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
                className="btn-modern px-6"
              >
                Cancel
              </Button>
              <button
                type="submit"
                disabled={isLoading || !password.trim()}
                className={cn(
                  'btn-gradient px-6 disabled:opacity-50',
                  isEarly && 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                )}
                style={isEarly ? { background: 'linear-gradient(135deg, #22c55e 0%, #059669 100%)' } : undefined}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <span>Complete</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Close button */}
          <Dialog.Close asChild>
            <button
              type="button"
              className={cn(
                'absolute top-6 right-6 p-2 rounded-xl',
                'text-muted-foreground hover:text-foreground',
                'hover:bg-muted/50',
                'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary',
                'transition-all duration-200'
              )}
              aria-label="Close"
              disabled={isLoading}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
});

CompletionModal.displayName = 'CompletionModal';

export default CompletionModal;
