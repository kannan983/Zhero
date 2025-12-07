import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';
import { OverviewCards } from '@/components/admin/dashboard/overview-cards';

/**
 * Admin Dashboard - Main overview page
 */
export default function AdminDashboard() {
  // Mock data - in a real app, fetch from tRPC endpoint
  const metricsCards = [
    {
      label: 'Total Users',
      value: '2,543',
      change: { value: 12, isPositive: true },
      icon: '👥',
      color: 'blue' as const,
    },
    {
      label: 'Premium Users',
      value: '342',
      change: { value: 8, isPositive: true },
      icon: '⭐',
      color: 'purple' as const,
    },
    {
      label: 'Active Countdowns',
      value: '1,234',
      change: { value: 5, isPositive: true },
      icon: '⏳',
      color: 'green' as const,
    },
    {
      label: 'Conversion Rate',
      value: '13.4%',
      change: { value: 2, isPositive: false },
      icon: '📈',
      color: 'red' as const,
    },
  ];

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Dashboard"
        description="Welcome to the Zhero admin panel. Monitor your application metrics here."
      />

      <OverviewCards cards={metricsCards} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Activity</h2>
          <div className="text-slate-600 text-center py-8">
            <p>Activity feed loading...</p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">System Health</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">API Uptime</span>
              <span className="font-semibold text-green-600">99.9%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Avg Response Time</span>
              <span className="font-semibold">145ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Error Rate</span>
              <span className="font-semibold text-green-600">0.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
