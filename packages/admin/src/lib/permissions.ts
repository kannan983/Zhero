export type AdminRole = 'super_admin' | 'admin' | 'support' | 'viewer';

const PERMISSIONS: Record<AdminRole, Set<string>> = {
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

/**
 * Check if a user with the given role has a specific permission
 */
export function hasPermission(role: AdminRole, permission: string): boolean {
  const rolePerms = PERMISSIONS[role];
  if (!rolePerms) return false;
  if (rolePerms.has('*')) return true;
  return rolePerms.has(permission);
}

/**
 * Check if a user with the given role has all specified permissions
 */
export function checkPermissions(role: AdminRole, permissions: string[]): boolean {
  return permissions.every((perm) => hasPermission(role, perm));
}

/**
 * Get all permissions for a given role
 */
export function getPermissions(role: AdminRole): string[] {
  const perms = PERMISSIONS[role];
  if (!perms) return [];
  if (perms.has('*')) {
    return Array.from(getAllPermissions());
  }
  return Array.from(perms);
}

/**
 * Get all possible permissions in the system
 */
function getAllPermissions(): Set<string> {
  const allPerms = new Set<string>();
  for (const perms of Object.values(PERMISSIONS)) {
    if (!perms.has('*')) {
      perms.forEach((p) => allPerms.add(p));
    }
  }
  return allPerms;
}
