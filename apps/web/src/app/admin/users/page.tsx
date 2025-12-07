import React from 'react';
import { AdminHeader } from '@/components/admin/shared/admin-header';
import { UserTable } from '@/components/admin/users/user-table';

/**
 * Users Management Page
 */
export default function UsersPage() {
  // Mock users data - in a real app, fetch from tRPC endpoint
  const mockUsers = [
    {
      id: 'user-1',
      email: 'john@example.com',
      name: 'John Doe',
      plan: 'PREMIUM' as const,
      status: 'active',
      isDisabled: false,
      createdAt: new Date('2024-01-15'),
    },
    {
      id: 'user-2',
      email: 'jane@example.com',
      name: 'Jane Smith',
      plan: 'FREE' as const,
      status: 'active',
      isDisabled: false,
      createdAt: new Date('2024-02-20'),
    },
    {
      id: 'user-3',
      email: 'bob@example.com',
      name: 'Bob Johnson',
      plan: 'PREMIUM' as const,
      status: 'suspended',
      isDisabled: true,
      createdAt: new Date('2023-11-10'),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Users"
        description="Manage user accounts and permissions"
        actions={
          <button className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
            Export Users
          </button>
        }
      />

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Search users..."
            className="flex-1 px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select className="px-4 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option>All Plans</option>
            <option>FREE</option>
            <option>PREMIUM</option>
          </select>
        </div>

        <UserTable users={mockUsers} />
      </div>
    </div>
  );
}
