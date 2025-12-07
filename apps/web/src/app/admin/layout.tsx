import React, { ReactNode } from 'react';
import { AdminSidebar } from '@/components/admin/shared/admin-sidebar';

interface AdminLayoutProps {
  children: ReactNode;
}

/**
 * Admin layout with sidebar navigation
 */
export default function AdminLayout({ children }: AdminLayoutProps) {
  // In a real app, fetch the user role from session/auth
  const userRole = 'super_admin' as const;

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminSidebar userRole={userRole} />
      <div className="flex-1 overflow-auto">
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
