'use client';

import React, { useState } from 'react';
import { createCountdownSchema, type CreateCountdownInput } from '@/server/trpc/schemas';

interface CountdownFormProps {
  onSubmit: (data: CreateCountdownInput) => Promise<void>;
  isLoading?: boolean;
  error?: string;
}

const ICON_OPTIONS = [
  '🎯',
  '🏆',
  '🎉',
  '🎊',
  '✈️',
  '🏖️',
  '💼',
  '🎓',
  '💍',
  '👶',
  '🏠',
  '🚗',
];

const COLOR_OPTIONS = [
  '#6366f1', // Indigo
  '#ec4899', // Pink
  '#f97316', // Orange
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#f43f5e', // Rose
  '#14b8a6', // Teal
];

// Helper to format date for datetime-local input (local time)
function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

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
    color: '#6366f1',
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

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      targetDate: new Date(e.target.value),
    });
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    return formatDateForInput(now);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      {(error || validationError) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error || validationError}</p>
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Countdown Title *
        </label>
        <input
          id="title"
          type="text"
          maxLength={255}
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., My Birthday, Project Launch"
          className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          maxLength={1000}
          value={formData.description || ''}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value || undefined })
          }
          placeholder="Add any details about your countdown..."
          rows={3}
          className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="targetDate" className="block text-sm font-medium text-gray-700">
          Target Date & Time *
        </label>
        <input
          id="targetDate"
          type="datetime-local"
          value={formatDateForInput(formData.targetDate)}
          onChange={handleDateChange}
          min={getMinDateTime()}
          className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-indigo-500 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Color
        </label>
        <div className="flex gap-2 flex-wrap">
          {COLOR_OPTIONS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setFormData({ ...formData, color })}
              className={`w-10 h-10 rounded-full border-2 transition-all ${
                formData.color === color ? 'border-gray-800 scale-110' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Icon (Optional)
        </label>
        <div className="flex gap-2 flex-wrap">
          {ICON_OPTIONS.map((icon) => (
            <button
              key={icon}
              type="button"
              onClick={() => setSelectedIcon(icon)}
              className={`text-2xl p-2 rounded-lg border-2 transition-all ${
                selectedIcon === icon
                  ? 'border-gray-800 bg-gray-100'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
      >
        {isLoading ? 'Creating...' : 'Create Countdown'}
      </button>
    </form>
  );
}
