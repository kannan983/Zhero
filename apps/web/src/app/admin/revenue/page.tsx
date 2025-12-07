import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';

/**
 * Revenue Dashboard Page
 */
export default function RevenuePage() {
  return (
    <div className="space-y-6">
      <AdminHeader
        title="Revenue"
        description="Monitor subscription and revenue metrics"
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <p className="text-slate-600 text-sm font-medium">MRR</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">$12,450</p>
          <p className="text-sm text-green-600 mt-2">↑ 8% vs last month</p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <p className="text-slate-600 text-sm font-medium">ARR</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">$149,400</p>
          <p className="text-sm text-green-600 mt-2">↑ 12% vs last year</p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <p className="text-slate-600 text-sm font-medium">ARPU</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">$43.60</p>
          <p className="text-sm text-slate-600 mt-2">Average per user</p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <p className="text-slate-600 text-sm font-medium">Churn Rate</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">2.3%</p>
          <p className="text-sm text-green-600 mt-2">↓ 0.5% improvement</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Transactions</h2>
        <div className="text-slate-600 text-center py-8">
          <p>Transaction history will appear here</p>
        </div>
      </div>
    </div>
  );
}
