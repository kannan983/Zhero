import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CompletionModal } from '../completion-modal';

// Note: We need to add @testing-library/user-event to dependencies
// For now, we'll use fireEvent

describe('CompletionModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onComplete: vi.fn().mockResolvedValue(undefined),
    countdownTitle: 'Test Countdown',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render modal when open', () => {
      render(<CompletionModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Complete Countdown')).toBeInTheDocument();
    });

    it('should not render modal when closed', () => {
      render(<CompletionModal {...defaultProps} isOpen={false} />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should display countdown title', () => {
      render(<CompletionModal {...defaultProps} />);

      expect(screen.getByText(/"Test Countdown"/)).toBeInTheDocument();
    });

    it('should show early completion message when isEarly is true', () => {
      render(<CompletionModal {...defaultProps} isEarly />);

      expect(screen.getByText(/completing.*early/i)).toBeInTheDocument();
      expect(screen.getByText('Early Completion Bonus!')).toBeInTheDocument();
    });

    it('should show regular message when isEarly is false', () => {
      render(<CompletionModal {...defaultProps} isEarly={false} />);

      expect(screen.getByText(/Ready to complete/)).toBeInTheDocument();
    });
  });

  describe('password input', () => {
    it('should have password input', () => {
      render(<CompletionModal {...defaultProps} />);

      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toBeInTheDocument();
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should autofocus password input', () => {
      render(<CompletionModal {...defaultProps} />);

      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toHaveFocus();
    });

    it('should update password value on input', () => {
      render(<CompletionModal {...defaultProps} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'testpassword' } });

      expect(passwordInput).toHaveValue('testpassword');
    });
  });

  describe('form submission', () => {
    it('should call onComplete with password when form is submitted', async () => {
      const onComplete = vi.fn().mockResolvedValue(undefined);
      render(<CompletionModal {...defaultProps} onComplete={onComplete} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'mypassword' } });

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledWith('mypassword');
      });
    });

    it('should show error when password is empty', async () => {
      render(<CompletionModal {...defaultProps} />);

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/enter your password/i)).toBeInTheDocument();
      });
    });

    it('should show error when onComplete fails', async () => {
      const onComplete = vi.fn().mockRejectedValue(new Error('Invalid password'));
      render(<CompletionModal {...defaultProps} onComplete={onComplete} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText('Invalid password')).toBeInTheDocument();
      });
    });

    it('should show external error when provided', () => {
      render(
        <CompletionModal {...defaultProps} error="External error message" />
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('External error message')).toBeInTheDocument();
    });
  });

  describe('loading state', () => {
    it('should show loading indicator when isLoading is true', () => {
      render(<CompletionModal {...defaultProps} isLoading />);

      expect(screen.getByText(/completing/i)).toBeInTheDocument();
    });

    it('should disable inputs when loading', () => {
      render(<CompletionModal {...defaultProps} isLoading />);

      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toBeDisabled();
    });

    it('should disable buttons when loading', () => {
      render(<CompletionModal {...defaultProps} isLoading />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      const submitButton = screen.getByText(/completing/i).closest('button');

      expect(cancelButton).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });
  });

  describe('cancel behavior', () => {
    it('should call onClose when cancel button is clicked', () => {
      const onClose = vi.fn();
      render(<CompletionModal {...defaultProps} onClose={onClose} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when close button is clicked', () => {
      const onClose = vi.fn();
      render(<CompletionModal {...defaultProps} onClose={onClose} />);

      const closeButton = screen.getByRole('button', { name: /close/i });
      fireEvent.click(closeButton);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('should not call onClose when loading', () => {
      const onClose = vi.fn();
      render(
        <CompletionModal {...defaultProps} onClose={onClose} isLoading />
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should clear password when modal closes', async () => {
      const { rerender } = render(<CompletionModal {...defaultProps} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'testpassword' } });
      expect(passwordInput).toHaveValue('testpassword');

      // Close and reopen modal
      rerender(<CompletionModal {...defaultProps} isOpen={false} />);
      rerender(<CompletionModal {...defaultProps} isOpen={true} />);

      const newPasswordInput = screen.getByLabelText(/password/i);
      expect(newPasswordInput).toHaveValue('');
    });
  });

  describe('submit button state', () => {
    it('should disable submit button when password is empty', () => {
      render(<CompletionModal {...defaultProps} />);

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      expect(submitButton).toBeDisabled();
    });

    it('should enable submit button when password is entered', () => {
      render(<CompletionModal {...defaultProps} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'password' } });

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      expect(submitButton).not.toBeDisabled();
    });
  });

  describe('accessibility', () => {
    it('should have accessible dialog role', () => {
      render(<CompletionModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have aria-describedby for modal description', () => {
      render(<CompletionModal {...defaultProps} />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-describedby');
    });

    it('should have alert role for error messages', async () => {
      render(
        <CompletionModal {...defaultProps} error="Test error" />
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('early completion styling', () => {
    it('should have green submit button for early completion', () => {
      render(<CompletionModal {...defaultProps} isEarly />);

      // Enter password to enable submit button
      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'password' } });

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      expect(submitButton).toHaveClass('bg-green-600');
    });

    it('should have blue submit button for regular completion', () => {
      render(<CompletionModal {...defaultProps} isEarly={false} />);

      const passwordInput = screen.getByLabelText(/password/i);
      fireEvent.change(passwordInput, { target: { value: 'password' } });

      const submitButton = screen.getByRole('button', {
        name: /complete countdown/i,
      });
      expect(submitButton).toHaveClass('bg-blue-600');
    });
  });
});
