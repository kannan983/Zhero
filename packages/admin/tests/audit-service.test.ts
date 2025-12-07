import { describe, it, expect } from 'vitest';
import { formatAuditAction, createAuditLogEntry, isAuditActionValid } from '../src/lib/audit-service';

describe('Audit Service', () => {
  describe('createAuditLogEntry', () => {
    it('should create an audit log entry with required fields', () => {
      const entry = createAuditLogEntry({
        adminId: 'admin-1',
        action: 'user_disabled',
        targetType: 'user',
        targetId: 'user-123',
        ip: '192.168.1.1',
        details: { reason: 'Account violation' },
      });

      expect(entry).toEqual(
        expect.objectContaining({
          adminId: 'admin-1',
          action: 'user_disabled',
          targetType: 'user',
          targetId: 'user-123',
          ip: '192.168.1.1',
          details: { reason: 'Account violation' },
        })
      );
      expect(entry.createdAt).toBeInstanceOf(Date);
    });

    it('should create entry without optional fields', () => {
      const entry = createAuditLogEntry({
        adminId: 'admin-1',
        action: 'config_updated',
      });

      expect(entry).toEqual(
        expect.objectContaining({
          adminId: 'admin-1',
          action: 'config_updated',
        })
      );
      expect(entry.targetType).toBeUndefined();
      expect(entry.targetId).toBeUndefined();
      expect(entry.ip).toBeUndefined();
      expect(entry.details).toBeUndefined();
    });

    it('should set timestamp to current time', () => {
      const before = new Date();
      const entry = createAuditLogEntry({
        adminId: 'admin-1',
        action: 'premium_granted',
      });
      const after = new Date();

      expect(entry.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(entry.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('isAuditActionValid', () => {
    it('should validate correct audit actions', () => {
      const validActions = [
        'user_disabled',
        'user_enabled',
        'user_password_reset',
        'premium_granted',
        'premium_revoked',
        'note_added',
        'config_updated',
        'webhook_processed',
        'error_resolved',
        'impersonation_started',
        'impersonation_ended',
      ] as const;

      validActions.forEach((action) => {
        expect(isAuditActionValid(action)).toBe(true);
      });
    });

    it('should reject invalid actions', () => {
      expect(isAuditActionValid('invalid_action' as any)).toBe(false);
      expect(isAuditActionValid('user_deleted' as any)).toBe(false);
      expect(isAuditActionValid('' as any)).toBe(false);
    });
  });

  describe('formatAuditAction', () => {
    it('should convert action enum to human-readable format', () => {
      expect(formatAuditAction('user_disabled')).toBe('User Disabled');
      expect(formatAuditAction('user_enabled')).toBe('User Enabled');
      expect(formatAuditAction('user_password_reset')).toBe('User Password Reset');
      expect(formatAuditAction('premium_granted')).toBe('Premium Granted');
      expect(formatAuditAction('premium_revoked')).toBe('Premium Revoked');
      expect(formatAuditAction('note_added')).toBe('Note Added');
      expect(formatAuditAction('config_updated')).toBe('Config Updated');
      expect(formatAuditAction('webhook_processed')).toBe('Webhook Processed');
      expect(formatAuditAction('error_resolved')).toBe('Error Resolved');
      expect(formatAuditAction('impersonation_started')).toBe('Impersonation Started');
      expect(formatAuditAction('impersonation_ended')).toBe('Impersonation Ended');
    });
  });
});
