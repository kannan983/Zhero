'use client';

import React, { useState } from 'react';
import { createCountdownSchema, type CreateCountdownInput } from '@/server/trpc/schemas';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { cn } from '@/lib/utils';

interface CountdownFormProps {
  onSubmit: (data: CreateCountdownInput) => Promise<void>;
  isLoading?: boolean;
  error?: string;
}

const ICON_OPTIONS = [
  { emoji: '🎯', label: 'Goal' },
  { emoji: '🏆', label: 'Achievement' },
  { emoji: '🎉', label: 'Celebration' },
  { emoji: '🚀', label: 'Launch' },
  { emoji: '✈️', label: 'Travel' },
  { emoji: '📅', label: 'Event' },
  { emoji: '💼', label: 'Work' },
  { emoji: '🎓', label: 'Education' },
  { emoji: '💍', label: 'Wedding' },
  { emoji: '🏠', label: 'Home' },
  { emoji: '💪', label: 'Fitness' },
  { emoji: '🎵', label: 'Music' },
];

// Dark theme color palette
const COLOR_OPTIONS = [
  { color: '#00d4ff', name: 'Cyan', cssVar: 'cyan' },
  { color: '#06B6D4', name: 'Teal', cssVar: 'cyan' },
  { color: '#10B981', name: 'Emerald', cssVar: 'success' },
  { color: '#22c55e', name: 'Green', cssVar: 'success' },
  { color: '#ff6b6b', name: 'Coral', cssVar: 'coral' },
  { color: '#F59E0B', name: 'Amber', cssVar: 'warning' },
  { color: '#8B5CF6', name: 'Violet', cssVar: 'violet' },
  { color: '#EC4899', name: 'Pink', cssVar: 'pink' },
];

// Get default date (tomorrow at noon)
function getDefaultTargetDate(): Date {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);
  return tomorrow;
}

export function CountdownForm({
  onSubmit,
  isLoading = false,
  error,
}: CountdownFormProps) {
  const [formData, setFormData] = useState<CreateCountdownInput>({
    title: '',
    targetDate: getDefaultTargetDate(),
    color: '#00d4ff', // Default to cyan
  });
  const [selectedIcon, setSelectedIcon] = useState<string | undefined>();
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    try {
      const inputData = {
        ...formData,
        icon: selectedIcon,
      };

      // Validate using zod schema
      const validated = createCountdownSchema.parse(inputData);
      await onSubmit(validated);
    } catch (err: any) {
      setValidationError(err.message || 'Validation failed');
    }
  };

  const handleDateChange = (date: Date) => {
    setFormData({
      ...formData,
      targetDate: date,
    });
  };

  const getMinDate = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    return now;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto">
      {/* Error Display */}
      {(error || validationError) && (
        <div className="rounded-xl bg-[hsl(var(--coral-500)/0.1)] border border-[hsl(var(--coral-500)/0.3)] p-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[hsl(var(--coral-500)/0.2)] flex items-center justify-center">
              <svg className="w-5 h-5 text-[hsl(var(--coral-400))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-[hsl(var(--coral-400))] text-sm font-medium">{error || validationError}</p>
          </div>
        </div>
      )}

      {/* Title Input */}
      <div className="space-y-3">
        <label htmlFor="title" className="block text-sm font-semibold text-[hsl(var(--text-primary))]">
          What are you counting down to? <span className="text-[hsl(var(--cyan-400))]">*</span>
        </label>
        <input
          id="title"
          type="text"
          maxLength={255}
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Project Launch, Birthday, Vacation..."
          className="input-dark w-full text-lg"
          required
        />
      </div>

      {/* Description Input */}
      <div className="space-y-3">
        <label htmlFor="description" className="block text-sm font-semibold text-[hsl(var(--text-primary))]">
          Description <span className="text-[hsl(var(--text-muted))] font-normal">(optional)</span>
        </label>
        <textarea
          id="description"
          maxLength={1000}
          value={formData.description || ''}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value || undefined })
          }
          placeholder="Add any details or notes about your countdown..."
          rows={3}
          className="input-dark w-full resize-none"
        />
      </div>

      {/* Date Time Picker */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-[hsl(var(--text-primary))]">
          Target Date & Time <span className="text-[hsl(var(--cyan-400))]">*</span>
        </label>
        <div className="card-dark p-4">
          <DateTimePicker
            value={formData.targetDate}
            onChange={handleDateChange}
            minDate={getMinDate()}
            label=""
          />
        </div>
      </div>

      {/* Color Selection */}
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-[hsl(var(--text-primary))]">
          Choose a Color
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {COLOR_OPTIONS.map((option) => (
            <button
              key={option.color}
              type="button"
              onClick={() => setFormData({ ...formData, color: option.color })}
              className={cn(
                'group relative w-12 h-12 rounded-xl transition-all duration-300',
                'hover:scale-110 focus:outline-none',
                formData.color === option.color
                  ? 'scale-110 ring-2 ring-offset-2 ring-offset-[hsl(var(--bg-base))] ring-white/50'
                  : 'ring-1 ring-white/10 hover:ring-white/30'
              )}
              style={{ backgroundColor: option.color }}
              title={option.name}
            >
              {formData.color === option.color && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              {/* Glow effect */}
              <div
                className={cn(
                  'absolute inset-0 rounded-xl transition-opacity duration-300',
                  formData.color === option.color ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                )}
                style={{ boxShadow: `0 0 20px ${option.color}60` }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Icon Selection */}
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-[hsl(var(--text-primary))]">
          Pick an Icon <span className="text-[hsl(var(--text-muted))] font-normal">(optional)</span>
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {ICON_OPTIONS.map((option) => (
            <button
              key={option.emoji}
              type="button"
              onClick={() => setSelectedIcon(selectedIcon === option.emoji ? undefined : option.emoji)}
              className={cn(
                'group relative flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300',
                'hover:scale-105 focus:outline-none',
                selectedIcon === option.emoji
                  ? 'bg-[hsl(var(--cyan-400)/0.15)] border-2 border-[hsl(var(--cyan-400)/0.5)] glow-cyan'
                  : 'bg-[hsl(var(--bg-elevated))] border-2 border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--cyan-400)/0.3)] hover:bg-[hsl(var(--cyan-400)/0.05)]'
              )}
            >
              <span className="text-2xl group-hover:scale-110 transition-transform duration-200">
                {option.emoji}
              </span>
              <span className={cn(
                'text-[10px] font-medium mt-1 transition-colors',
                selectedIcon === option.emoji ? 'text-[hsl(var(--cyan-400))]' : 'text-[hsl(var(--text-muted))]'
              )}>
                {option.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !formData.title.trim()}
        className="relative w-full py-4 rounded-xl font-semibold text-white overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
      >
        {/* Gradient background */}
        <div
          className="absolute inset-0 transition-all duration-300 group-hover:brightness-110"
          style={{
            background: `linear-gradient(135deg, ${formData.color} 0%, ${formData.color}cc 100%)`,
          }}
        />

        {/* Glow effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
          style={{ boxShadow: `0 0 30px ${formData.color}50` }}
        />

        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

        {/* Button content */}
        <span className="relative flex items-center justify-center gap-3 text-lg">
          {isLoading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Creating...</span>
            </>
          ) : (
            <>
              <span>Create Countdown</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </span>
      </button>

      {/* Helper text */}
      <p className="text-center text-sm text-[hsl(var(--text-muted))]">
        Track your progress and stay motivated!
      </p>
    </form>
  );
}
