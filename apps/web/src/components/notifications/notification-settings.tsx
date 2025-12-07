'use client';

import { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { Loader2, CheckCircle } from 'lucide-react';

/**
 * Notification Settings Component
 * Form to manage notification preferences
 */
export function NotificationSettings() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Get current preferences
  const { data: preferencesData, isLoading } = trpc.notifications.preferences.useQuery();

  // Update preferences mutation
  const { mutate: updatePreferences } = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const preferences = preferencesData?.data;

  const [formState, setFormState] = useState({
    pushEnabled: true,
    reminderNotifications: true,
    completionNotifications: true,
    heroPointNotifications: true,
    marketingNotifications: false,
  });

  useEffect(() => {
    if (preferences) {
      setFormState({
        pushEnabled: preferences.pushEnabled,
        reminderNotifications: preferences.reminderNotifications,
        completionNotifications: preferences.completionNotifications,
        heroPointNotifications: preferences.heroPointNotifications,
        marketingNotifications: preferences.marketingNotifications,
      });
    }
  }, [preferences]);

  const handleChange = (key: keyof typeof formState) => {
    setFormState((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    updatePreferences(formState);
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 size={24} className="animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow dark:bg-gray-900 p-6">
      <h2 className="text-2xl font-bold mb-6">Notification Settings</h2>

      <div className="space-y-4">
        {/* Push Enabled */}
        <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
          <div>
            <h3 className="font-semibold">Push Notifications</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Receive notifications on your device
            </p>
          </div>
          <input
            type="checkbox"
            checked={formState.pushEnabled}
            onChange={() => handleChange('pushEnabled')}
            className="w-5 h-5 rounded"
          />
        </div>

        {/* Reminder Notifications */}
        <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
          <div>
            <h3 className="font-semibold">Countdown Reminders</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Get reminded before your countdowns reach zero
            </p>
          </div>
          <input
            type="checkbox"
            checked={formState.reminderNotifications}
            onChange={() => handleChange('reminderNotifications')}
            disabled={!formState.pushEnabled}
            className="w-5 h-5 rounded disabled:opacity-50"
          />
        </div>

        {/* Completion Notifications */}
        <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
          <div>
            <h3 className="font-semibold">Completion Notifications</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Get notified when countdowns reach zero
            </p>
          </div>
          <input
            type="checkbox"
            checked={formState.completionNotifications}
            onChange={() => handleChange('completionNotifications')}
            disabled={!formState.pushEnabled}
            className="w-5 h-5 rounded disabled:opacity-50"
          />
        </div>

        {/* Hero Points Notifications */}
        <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
          <div>
            <h3 className="font-semibold">Hero Points Alerts</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Get notified about hero points achievements
            </p>
          </div>
          <input
            type="checkbox"
            checked={formState.heroPointNotifications}
            onChange={() => handleChange('heroPointNotifications')}
            disabled={!formState.pushEnabled}
            className="w-5 h-5 rounded disabled:opacity-50"
          />
        </div>

        {/* Marketing Notifications */}
        <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700">
          <div>
            <h3 className="font-semibold">Marketing Emails</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Receive updates about new features and promotions
            </p>
          </div>
          <input
            type="checkbox"
            checked={formState.marketingNotifications}
            onChange={() => handleChange('marketingNotifications')}
            className="w-5 h-5 rounded"
          />
        </div>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center gap-2">
          <CheckCircle size={20} className="text-green-600" />
          <p className="text-green-700 dark:text-green-400">Settings saved successfully</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
      >
        {isSubmitting ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}
