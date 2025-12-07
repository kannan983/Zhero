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
 *
 * @example
 * ```tsx
 * <CompletionModal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   onComplete={async (password) => {
 *     await completeCountdown({ id, password });
 *   }}
 *   countdownTitle="New Year's Resolution"
 *   isEarly={true}
 * />
 * ```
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
        {/* Overlay */}
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/50',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        />

        {/* Content */}
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2',
            'bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
            'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]'
          )}
          aria-describedby="completion-modal-description"
        >
          {/* Header */}
          <Dialog.Title className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Complete Countdown
          </Dialog.Title>

          <Dialog.Description
            id="completion-modal-description"
            className="text-sm text-gray-600 dark:text-gray-400 mb-4"
          >
            {isEarly ? (
              <>
                You&apos;re completing{' '}
                <span className="font-medium text-gray-900 dark:text-white">
                  &quot;{countdownTitle}&quot;
                </span>{' '}
                early. Great job!
              </>
            ) : (
              <>
                Ready to complete{' '}
                <span className="font-medium text-gray-900 dark:text-white">
                  &quot;{countdownTitle}&quot;
                </span>
                ?
              </>
            )}
          </Dialog.Description>

          {/* Early completion badge */}
          {isEarly && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2">
                <span
                  className="text-2xl"
                  role="img"
                  aria-label="Party popper"
                >
                  🎉
                </span>
                <div>
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">
                    Early Completion Bonus!
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    You&apos;ll earn extra hero points for finishing ahead of
                    schedule.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Password input */}
            <div className="mb-4">
              <label
                htmlFor="completion-password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Enter your password to confirm
              </label>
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
                  error && 'border-red-500 focus-visible:ring-red-500'
                )}
              />
            </div>

            {/* Error message */}
            {error && (
              <div
                className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
                role="alert"
              >
                <p className="text-sm text-red-800 dark:text-red-200">
                  {error}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !password.trim()}
                className={cn(
                  isEarly
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                )}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4"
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
                    Completing...
                  </>
                ) : (
                  'Complete Countdown'
                )}
              </Button>
            </div>
          </form>

          {/* Close button */}
          <Dialog.Close asChild>
            <button
              type="button"
              className={cn(
                'absolute top-4 right-4 p-1 rounded-full',
                'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300',
                'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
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
