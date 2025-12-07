'use client';

import React from 'react';
import { ReactNode } from 'react';

interface PermissionGateProps {
  permission: string;
  userRole: 'super_admin' | 'admin' | 'support' | 'viewer';
  children: ReactNode;
  fallback?: ReactNode;
}

const PERMISSIONS = {
  super_admin: new Set(['*']),
  admin: new Set([
    'users:read',
    'users:write',
    'metrics:read',
    'revenue:read',
    'logs:read',
    'notes:write',
  ]),
  support: new Set(['users:read', 'users:write:limited', 'logs:read', 'notes:write']),
  viewer: new Set(['metrics:read', 'revenue:read']),
};

function hasPermission(role: string, permission: string): boolean {
  const rolePerms = PERMISSIONS[role as keyof typeof PERMISSIONS];
  if (!rolePerms) return false;
  if (rolePerms.has('*')) return true;
  return rolePerms.has(permission);
}

/**
 * Gate component that only renders children if user has permission
 */
export function PermissionGate({ permission, userRole, children, fallback }: PermissionGateProps) {
  if (!hasPermission(userRole, permission)) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}
