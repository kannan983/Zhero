export type AuditAction =
  | 'user_disabled'
  | 'user_enabled'
  | 'user_password_reset'
  | 'premium_granted'
  | 'premium_revoked'
  | 'note_added'
  | 'config_updated'
  | 'webhook_processed'
  | 'error_resolved'
  | 'impersonation_started'
  | 'impersonation_ended';

export interface AuditLogEntry {
  adminId: string;
  action: AuditAction;
  targetType?: string;
  targetId?: string;
  details?: Record<string, any>;
  ip?: string;
  createdAt: Date;
}

const VALID_ACTIONS: Set<AuditAction> = new Set([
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
]);

const ACTION_DISPLAY_NAMES: Record<AuditAction, string> = {
  user_disabled: 'User Disabled',
  user_enabled: 'User Enabled',
  user_password_reset: 'User Password Reset',
  premium_granted: 'Premium Granted',
  premium_revoked: 'Premium Revoked',
  note_added: 'Note Added',
  config_updated: 'Config Updated',
  webhook_processed: 'Webhook Processed',
  error_resolved: 'Error Resolved',
  impersonation_started: 'Impersonation Started',
  impersonation_ended: 'Impersonation Ended',
};

/**
 * Create an audit log entry
 */
export function createAuditLogEntry(
  entry: Omit<AuditLogEntry, 'createdAt'>
): AuditLogEntry {
  return {
    ...entry,
    createdAt: new Date(),
  };
}

/**
 * Validate if an action is a valid audit action
 */
export function isAuditActionValid(action: unknown): action is AuditAction {
  return typeof action === 'string' && VALID_ACTIONS.has(action as AuditAction);
}

/**
 * Convert audit action enum to human-readable format
 */
export function formatAuditAction(action: AuditAction): string {
  return ACTION_DISPLAY_NAMES[action] || action;
}

/**
 * Get all valid audit actions
 */
export function getValidAuditActions(): AuditAction[] {
  return Array.from(VALID_ACTIONS);
}
