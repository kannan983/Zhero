import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';

/**
 * Audit Log Page
 */
export default function AuditPage() {
  const mockAuditLogs = [
    {
      id: '1',
      action: 'user_disabled',
      admin: 'Admin User',
      targetUser: 'john@example.com',
      timestamp: new Date(),
      details: 'Account violation detected',
    },
    {
      id: '2',
      action: 'premium_granted',
      admin: 'Admin User',
      targetUser: 'jane@example.com',
      timestamp: new Date(Date.now() - 3600000),
      details: '30 days premium access',
    },
    {
      id: '3',
      action: 'user_password_reset',
      admin: 'Support User',
      targetUser: 'bob@example.com',
      timestamp: new Date(Date.now() - 7200000),
      details: 'User requested password reset',
    },
  ];

  const formatAction = (action: string) => {
    return action
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Audit Logs"
        description="View all admin actions and changes"
      />

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Search logs..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select className="px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option>All Actions</option>
            <option>User Disabled</option>
            <option>Premium Granted</option>
            <option>Password Reset</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Action</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Admin</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Target User</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Timestamp</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Details</th>
              </tr>
            </thead>
            <tbody>
              {mockAuditLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      {formatAction(log.action)}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{log.admin}</td>
                  <td className="px-6 py-4 text-slate-600">{log.targetUser}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {log.timestamp.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
