'use client';

import React from 'react';
import { ReactNode } from 'react';

interface AdminHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

/**
 * Admin page header component
 */
export function AdminHeader({ title, description, actions }: AdminHeaderProps) {
  return (
    <div className="border-b border-slate-200 pb-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          {description && (
            <p className="mt-2 text-slate-600">{description}</p>
          )}
        </div>
        {actions && (
          <div className="ml-4 flex items-center gap-4">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
