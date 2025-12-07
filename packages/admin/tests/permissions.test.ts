import { describe, it, expect } from 'vitest';
import { hasPermission, checkPermissions, AdminRole } from '../src/lib/permissions';

describe('Permissions', () => {
  describe('hasPermission', () => {
    it('should grant all permissions to super_admin', () => {
      expect(hasPermission('super_admin', 'users:read')).toBe(true);
      expect(hasPermission('super_admin', 'users:write')).toBe(true);
      expect(hasPermission('super_admin', 'config:write')).toBe(true);
      expect(hasPermission('super_admin', 'users:impersonate')).toBe(true);
    });

    it('should grant correct permissions to admin role', () => {
      expect(hasPermission('admin', 'users:read')).toBe(true);
      expect(hasPermission('admin', 'users:write')).toBe(true);
      expect(hasPermission('admin', 'metrics:read')).toBe(true);
      expect(hasPermission('admin', 'revenue:read')).toBe(true);
      expect(hasPermission('admin', 'logs:read')).toBe(true);
      expect(hasPermission('admin', 'users:impersonate')).toBe(false);
      expect(hasPermission('admin', 'config:write')).toBe(false);
    });

    it('should grant correct permissions to support role', () => {
      expect(hasPermission('support', 'users:read')).toBe(true);
      expect(hasPermission('support', 'users:write:limited')).toBe(true);
      expect(hasPermission('support', 'logs:read')).toBe(true);
      expect(hasPermission('support', 'users:write')).toBe(false);
      expect(hasPermission('support', 'metrics:read')).toBe(false);
      expect(hasPermission('support', 'users:impersonate')).toBe(false);
    });

    it('should grant correct permissions to viewer role', () => {
      expect(hasPermission('viewer', 'metrics:read')).toBe(true);
      expect(hasPermission('viewer', 'revenue:read')).toBe(true);
      expect(hasPermission('viewer', 'users:read')).toBe(false);
      expect(hasPermission('viewer', 'users:write')).toBe(false);
      expect(hasPermission('viewer', 'logs:read')).toBe(false);
    });
  });

  describe('checkPermissions', () => {
    it('should return true if all permissions are granted', () => {
      const result = checkPermissions('admin', ['users:read', 'users:write', 'metrics:read']);
      expect(result).toBe(true);
    });

    it('should return false if any permission is missing', () => {
      const result = checkPermissions('admin', ['users:read', 'config:write']);
      expect(result).toBe(false);
    });

    it('should return true if empty permission array', () => {
      const result = checkPermissions('viewer', []);
      expect(result).toBe(true);
    });

    it('should work with super_admin for any permissions', () => {
      const result = checkPermissions('super_admin', [
        'users:impersonate',
        'config:write',
        'any:thing',
      ]);
      expect(result).toBe(true);
    });
  });
});
