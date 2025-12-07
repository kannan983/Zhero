/**
 * Admin Role Type
 */
export type AdminRole = 'super_admin' | 'admin' | 'support' | 'viewer';

/**
 * Check if a user with the given role has a specific permission
 */
function hasPermission(role: AdminRole, permission: string): boolean {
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

  const rolePerms = PERMISSIONS[role];
  if (!rolePerms) return false;
  if (rolePerms.has('*')) return true;
  return rolePerms.has(permission);
}

/**
 * Extract bearer token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7);
}

/**
 * Check if an IP address is whitelisted (if whitelist is configured)
 */
export function isIpWhitelisted(
  ip: string | null | undefined,
  whitelist?: string[]
): boolean {
  // No whitelist means all IPs are allowed
  if (!whitelist || whitelist.length === 0) return true;
  if (!ip) return false;
  return whitelist.includes(ip);
}

/**
 * Check if an admin has a specific permission
 */
export function checkAdminPermission(role: AdminRole, permission: string): boolean {
  return hasPermission(role, permission);
}

/**
 * Check if an admin has all required permissions
 */
export function checkAdminPermissions(role: AdminRole, permissions: string[]): boolean {
  return permissions.every((perm) => hasPermission(role, perm));
}

/**
 * Parse admin IP whitelist from environment variable
 */
export function parseAdminIpWhitelist(): string[] | undefined {
  const envValue = process.env.ADMIN_IP_WHITELIST;
  if (!envValue) return undefined;
  return envValue.split(',').map((ip) => ip.trim());
}

/**
 * Get the client IP from request headers (handles proxy headers)
 */
export function getClientIp(headers: Headers): string | null {
  // Check common proxy headers
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, use the first one
    return forwardedFor.split(',')[0].trim();
  }

  const realIp = headers.get('x-real-ip');
  if (realIp) return realIp;

  // Fallback to connection info if available
  return headers.get('x-client-ip');
}
