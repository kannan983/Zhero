import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';

/**
 * Admin Settings Page
 */
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <AdminHeader
        title="Settings"
        description="Configure system and admin settings"
      />

      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">IP Whitelist</h2>
          <p className="text-slate-600 text-sm mb-4">
            Restrict admin access to specific IP addresses (optional)
          </p>
          <textarea
            placeholder="192.168.1.1&#10;10.0.0.1&#10;127.0.0.1"
            className="w-full px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 font-mono text-sm"
          />
          <button className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
            Save Settings
          </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Admin Session Duration</h2>
          <p className="text-slate-600 text-sm mb-4">
            How long before admin sessions expire (in minutes)
          </p>
          <input
            type="number"
            defaultValue="60"
            className="px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 w-32"
          />
          <button className="mt-4 ml-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
            Update
          </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Webhooks</h2>
          <p className="text-slate-600 text-sm mb-4">
            LemonSqueezy Webhook Status
          </p>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span className="text-slate-700">Connected and receiving events</span>
          </div>
        </div>
      </div>
    </div>
  );
}
