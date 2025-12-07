'use client';

import React from 'react';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name: string | null;
  plan: 'FREE' | 'PREMIUM';
  status: string;
  isDisabled: boolean;
  createdAt: Date;
}

interface UserTableProps {
  users: User[];
  onUserClick?: (userId: string) => void;
}

/**
 * Table displaying list of users
 */
export function UserTable({ users, onUserClick }: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-6 py-3 text-left font-semibold text-slate-900">User</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-900">Email</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-900">Plan</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-900">Status</th>
            <th className="px-6 py-3 text-left font-semibold text-slate-900">Joined</th>
            <th className="px-6 py-3 text-right font-semibold text-slate-900">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-slate-200 hover:bg-slate-50">
              <td className="px-6 py-4">
                <div className="font-medium text-slate-900">{user.name || 'N/A'}</div>
              </td>
              <td className="px-6 py-4 text-slate-600">{user.email}</td>
              <td className="px-6 py-4">
                <span
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    user.plan === 'PREMIUM'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {user.plan}
                </span>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    user.isDisabled
                      ? 'bg-red-100 text-red-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {user.isDisabled ? 'Disabled' : 'Active'}
                </span>
              </td>
              <td className="px-6 py-4 text-slate-600">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  href={`/admin/users/${user.id}`}
                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                  onClick={() => onUserClick?.(user.id)}
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
