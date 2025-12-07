'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PermissionGate } from './permission-gate';

interface AdminSidebarProps {
  userRole: 'super_admin' | 'admin' | 'support' | 'viewer';
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
  permission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: '📊' },
  { label: 'Users', href: '/admin/users', icon: '👥', permission: 'users:read' },
  { label: 'Revenue', href: '/admin/revenue', icon: '💰', permission: 'revenue:read' },
  { label: 'Errors', href: '/admin/errors', icon: '⚠️', permission: 'logs:read' },
  { label: 'Audit Logs', href: '/admin/audit', icon: '📋', permission: 'logs:read' },
  { label: 'Settings', href: '/admin/settings', icon: '⚙️', permission: 'users:write' },
];

/**
 * Admin sidebar navigation component
 */
export function AdminSidebar({ userRole }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-white p-6 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Zhero Admin</h1>
        <p className="text-sm text-slate-400 mt-1">{userRole}</p>
      </div>

      <nav className="space-y-2">
        {NAV_ITEMS.map((item) => (
          <PermissionGate
            key={item.href}
            permission={item.permission || '*'}
            userRole={userRole}
          >
            <Link
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded transition ${
                pathname === item.href
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          </PermissionGate>
        ))}
      </nav>
    </aside>
  );
}
