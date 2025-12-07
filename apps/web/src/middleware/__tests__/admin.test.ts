import { describe, it, expect, vi } from 'vitest';
import {
  verifyAdminToken,
  extractTokenFromHeader,
  isIpWhitelisted,
  checkAdminPermission,
} from '../admin';

describe('Admin Middleware', () => {
  describe('extractTokenFromHeader', () => {
    it('should extract token from Bearer header', () => {
      const token = extractTokenFromHeader('Bearer test-token-123');
      expect(token).toBe('test-token-123');
    });

    it('should return null for missing Bearer prefix', () => {
      const token = extractTokenFromHeader('test-token-123');
      expect(token).toBeNull();
    });

    it('should return null for empty header', () => {
      const token = extractTokenFromHeader('');
      expect(token).toBeNull();
    });

    it('should return null for null header', () => {
      const token = extractTokenFromHeader(null);
      expect(token).toBeNull();
    });
  });

  describe('isIpWhitelisted', () => {
    it('should return true if IP is in whitelist', () => {
      const whitelist = ['192.168.1.1', '10.0.0.1', '127.0.0.1'];
      expect(isIpWhitelisted('192.168.1.1', whitelist)).toBe(true);
      expect(isIpWhitelisted('10.0.0.1', whitelist)).toBe(true);
    });

    it('should return false if IP is not in whitelist', () => {
      const whitelist = ['192.168.1.1', '10.0.0.1'];
      expect(isIpWhitelisted('192.168.1.2', whitelist)).toBe(false);
    });

    it('should return true if whitelist is empty (no restriction)', () => {
      expect(isIpWhitelisted('192.168.1.2', [])).toBe(true);
      expect(isIpWhitelisted('192.168.1.2', undefined)).toBe(true);
    });

    it('should handle IPv6 addresses', () => {
      const whitelist = ['::1', '2001:db8::1'];
      expect(isIpWhitelisted('::1', whitelist)).toBe(true);
      expect(isIpWhitelisted('2001:db8::1', whitelist)).toBe(true);
      expect(isIpWhitelisted('2001:db8::2', whitelist)).toBe(false);
    });
  });

  describe('checkAdminPermission', () => {
    it('should return true if admin has required permission', () => {
      const adminRole = 'admin';
      const requiredPermission = 'users:read';
      expect(checkAdminPermission(adminRole, requiredPermission)).toBe(true);
    });

    it('should return false if admin lacks required permission', () => {
      const adminRole = 'viewer';
      const requiredPermission = 'users:write';
      expect(checkAdminPermission(adminRole, requiredPermission)).toBe(false);
    });

    it('should grant all permissions to super_admin', () => {
      const adminRole = 'super_admin';
      expect(checkAdminPermission(adminRole, 'users:impersonate')).toBe(true);
      expect(checkAdminPermission(adminRole, 'config:write')).toBe(true);
      expect(checkAdminPermission(adminRole, 'any:permission')).toBe(true);
    });
  });
});
