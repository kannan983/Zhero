import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';

/**
 * Error Monitoring Page
 */
export default function ErrorsPage() {
  const mockErrors = [
    {
      id: '1',
      level: 'critical',
      message: 'Database connection timeout',
      count: 23,
      lastOccurrence: new Date(),
      resolved: false,
    },
    {
      id: '2',
      level: 'error',
      message: 'Invalid token validation',
      count: 12,
      lastOccurrence: new Date(Date.now() - 3600000),
      resolved: false,
    },
    {
      id: '3',
      level: 'warning',
      message: 'Slow API response detected',
      count: 5,
      lastOccurrence: new Date(Date.now() - 7200000),
      resolved: true,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Error Monitoring"
        description="Track and manage application errors"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600 text-sm font-medium">Critical Errors</p>
          <p className="text-3xl font-bold text-red-900 mt-2">23</p>
          <p className="text-sm text-red-600 mt-2">In last 24 hours</p>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <p className="text-orange-600 text-sm font-medium">Total Errors</p>
          <p className="text-3xl font-bold text-orange-900 mt-2">147</p>
          <p className="text-sm text-orange-600 mt-2">Requires attention</p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <p className="text-green-600 text-sm font-medium">Resolved</p>
          <p className="text-3xl font-bold text-green-900 mt-2">12</p>
          <p className="text-sm text-green-600 mt-2">This month</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Errors</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Level</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Message</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Count</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Last Occurrence</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockErrors.map((error) => (
                <tr key={error.id} className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded text-xs font-medium ${
                        error.level === 'critical'
                          ? 'bg-red-100 text-red-800'
                          : error.level === 'error'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {error.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{error.message}</td>
                  <td className="px-6 py-4 font-medium">{error.count}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {error.lastOccurrence.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {error.resolved ? (
                      <span className="text-green-600 font-medium">Resolved</span>
                    ) : (
                      <button className="text-indigo-600 hover:text-indigo-800 font-medium">
                        Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
