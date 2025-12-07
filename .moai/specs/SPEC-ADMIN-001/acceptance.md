# SPEC-ADMIN-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Admin Authentication

```gherkin
Feature: Admin Authentication

Scenario: User with admin role accesses admin panel
  Given I am logged in as a user with "admin" role
  When I navigate to /admin
  Then I should see the admin dashboard
  And my session should be logged in audit trail
  And session should expire after 1 hour of inactivity

Scenario: User without admin role denied access
  Given I am logged in as a regular user
  When I navigate to /admin
  Then I should be redirected to homepage
  And no admin session should be created

Scenario: Admin session invalidated on password change
  Given I have an active admin session
  When I change my password
  Then my admin session should be invalidated
  And I should need to re-authenticate
```

---

### Scenario 2: Dashboard Overview

```gherkin
Feature: Admin Dashboard

Scenario: View dashboard metrics
  Given I am an admin on the dashboard
  Then I should see total user count
  And I should see premium user count
  And I should see active countdown count
  And I should see MRR (Monthly Recurring Revenue)
  And metrics should refresh every 30 seconds

Scenario: Dashboard shows accurate conversion rate
  Given there are 100 total users
  And 10 users have premium subscriptions
  When I view the dashboard
  Then conversion rate should show "10%"
```

---

### Scenario 3: User Management

```gherkin
Feature: User Management

Scenario: Search users by email
  Given there are users with emails containing "test"
  When I search for "test" in user list
  Then I should see only users with "test" in their email
  And results should be paginated

Scenario: View user details
  Given I click on user "test@example.com"
  When the user detail page loads
  Then I should see user's email and name
  And I should see their countdown statistics
  And I should see their Hero Points total
  And I should see their subscription status
  And I should see admin notes history

Scenario: Disable user account
  Given I am viewing user "problem@example.com"
  When I click "Disable Account"
  And I enter reason "Spam activity"
  Then user account should be disabled
  And action should be logged in audit trail
  And user should not be able to login

Scenario: Add admin note to user
  Given I am viewing user "customer@example.com"
  When I add note "Requested refund assistance"
  Then note should appear in user's admin notes
  And note should show my admin email
  And action should be logged in audit trail
```

---

### Scenario 4: User Impersonation (Super Admin)

```gherkin
Feature: User Impersonation

Scenario: Super admin impersonates user
  Given I am logged in as super_admin
  And I am viewing user "user@example.com"
  When I click "Impersonate User"
  Then I should receive a temporary session token
  And session should expire after 15 minutes
  And red banner should show "Impersonating: user@example.com"
  And all my actions should be logged with "impersonated_by"

Scenario: Regular admin cannot impersonate
  Given I am logged in as "admin" role (not super_admin)
  When I view user detail page
  Then "Impersonate User" button should not be visible

Scenario: Impersonation logged in audit
  Given super_admin impersonates "user@example.com"
  When viewing audit logs
  Then entry should show "user.impersonate" action
  And entry should show target user ID
  And entry should show admin's IP
```

---

### Scenario 5: Revenue Tracking

```gherkin
Feature: Revenue Tracking

Scenario: View revenue overview
  Given LemonSqueezy has processed subscriptions
  When I navigate to Revenue page
  Then I should see MRR (Monthly Recurring Revenue)
  And I should see ARR (Annual Recurring Revenue)
  And I should see active subscription count
  And I should see churn rate
  And I should see ARPU (Average Revenue Per User)

Scenario: View recent transactions
  Given there are payment transactions
  When I view the transactions list
  Then I should see customer email
  And I should see amount and currency
  And I should see status (success/failed/refunded)
  And I should see date
  And I should be able to click to view in LemonSqueezy

Scenario: Revenue chart shows trends
  Given there is revenue data for last 30 days
  When I view the revenue chart
  Then I should see daily revenue bars
  And I should be able to toggle weekly/monthly view
  And chart should highlight refunds differently
```

---

### Scenario 6: LemonSqueezy Webhook Handling

```gherkin
Feature: LemonSqueezy Webhooks

Scenario: New subscription created
  Given user "new@example.com" exists in Zhero
  When LemonSqueezy sends "subscription_created" webhook
  Then subscription should be linked to user
  And user's subscription status should update to "premium"
  And webhook event should be stored
  And revenue metrics should update

Scenario: Subscription cancelled
  Given user "cancelling@example.com" has active subscription
  When LemonSqueezy sends "subscription_cancelled" webhook
  Then subscription status should update to "cancelled"
  And endsAt date should be set
  And user retains access until end date

Scenario: Payment failed
  Given user "failing@example.com" has subscription
  When LemonSqueezy sends "subscription_payment_failed" webhook
  Then payment failure should be logged
  And admin should receive alert email
  And subscription status should reflect payment issue

Scenario: Webhook signature validation
  Given a webhook request without valid signature
  When webhook endpoint receives request
  Then request should be rejected with 401
  And no database changes should occur
```

---

### Scenario 7: Error Monitoring

```gherkin
Feature: Error Monitoring

Scenario: View error logs
  Given there are logged errors in the system
  When I navigate to Errors page
  Then I should see recent errors (last 24h)
  And errors should show level (error/warn/info)
  And errors should show message and count
  And similar errors should be grouped by fingerprint

Scenario: View error details
  Given I click on error "Database connection timeout"
  When error detail modal opens
  Then I should see full error message
  And I should see stack trace
  And I should see context (user ID, endpoint, etc.)
  And I should see first and last occurrence times

Scenario: Mark error as resolved
  Given there is an unresolved error
  When I click "Mark as Resolved"
  Then error should be marked resolved
  And my admin ID should be recorded as resolver
  And error should move to resolved section

Scenario: Filter errors by level
  Given there are errors of different levels
  When I filter by "error" level only
  Then I should only see error-level entries
  And warn and info should be hidden
```

---

### Scenario 8: Audit Trail

```gherkin
Feature: Audit Trail

Scenario: All admin actions logged
  Given I perform various admin actions
  When I view the audit log
  Then I should see entries for:
    | action | example |
    | user.disable | Disabled user account |
    | user.enable | Enabled user account |
    | user.impersonate | Impersonated user |
    | subscription.grant | Granted premium |
    | error.resolve | Resolved error |
  And each entry should have timestamp, admin, IP

Scenario: Audit log is immutable
  Given there are audit log entries
  Then there should be no way to edit entries
  And there should be no way to delete entries
  And attempting modification should fail

Scenario: Export audit log
  Given I want to export audit logs
  When I click "Export CSV"
  Then I should receive a CSV file
  And CSV should contain all visible entries
  And CSV should be properly formatted
```

---

### Scenario 9: Performance Metrics

```gherkin
Feature: Performance Metrics

Scenario: View API performance
  Given the system has been collecting metrics
  When I view Performance page
  Then I should see average response time
  And I should see P95 and P99 response times
  And I should see slowest endpoints table
  And I should see response time chart (24h)

Scenario: View system resources
  Given system is running
  When I view Performance page
  Then I should see CPU usage gauge
  And I should see memory usage gauge
  And I should see active database connections
  And I should see Redis cache hit rate
  And I should see system uptime
```

---

### Scenario 10: Role-Based Access

```gherkin
Feature: Role-Based Access Control

Scenario: Viewer role has limited access
  Given I am logged in with "viewer" role
  Then I can view dashboard metrics
  And I can view revenue data
  But I cannot disable users
  But I cannot add admin notes
  But I cannot resolve errors

Scenario: Support role can manage users
  Given I am logged in with "support" role
  Then I can view and search users
  And I can add admin notes
  And I can reset user passwords
  But I cannot grant premium subscriptions
  But I cannot impersonate users

Scenario: Admin role has most permissions
  Given I am logged in with "admin" role
  Then I can perform all support actions
  And I can grant/revoke premium
  And I can resolve errors
  But I cannot impersonate users
  But I cannot manage admin roles
```

---

## Edge Cases

### Edge Case 1: Concurrent Admin Sessions

```gherkin
Scenario: Multiple admins editing same user
  Given Admin A is viewing user "shared@example.com"
  And Admin B is also viewing the same user
  When Admin A disables the user
  Then Admin B should see updated status on refresh
  And both actions should be logged separately
```

### Edge Case 2: Self-Disable Prevention

```gherkin
Scenario: Admin cannot disable themselves
  Given I am admin "admin@zhero.app"
  When I try to disable my own account
  Then action should be blocked
  And error message "Cannot disable your own account" should appear
```

### Edge Case 3: Webhook Idempotency

```gherkin
Scenario: Duplicate webhook handled gracefully
  Given subscription_created webhook was already processed
  When same webhook is received again (retry)
  Then no duplicate subscription should be created
  And duplicate event should be logged
  And 200 response should be returned
```

---

## API Response Examples

### Dashboard Overview Response
```json
{
  "users": {
    "total": 15420,
    "activeToday": 1250,
    "newThisWeek": 342,
    "premiumCount": 890,
    "conversionRate": 5.77
  },
  "countdowns": {
    "total": 45230,
    "activeCount": 12450,
    "completedToday": 567,
    "completionRate": 72.4
  },
  "revenue": {
    "mtdRevenue": 8450.00,
    "mrr": 4225.00,
    "arpu": 4.75,
    "churnRate": 3.2
  },
  "system": {
    "activeConnections": 234,
    "errorRate": 0.02,
    "avgResponseTime": 145,
    "uptime": 99.98
  }
}
```

### User Detail Response
```json
{
  "id": "clx123abc",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2024-01-15T10:30:00Z",
  "lastActiveAt": "2024-12-06T08:15:00Z",
  "emailVerified": true,
  "isDisabled": false,
  "subscriptionStatus": "premium",
  "subscriptionStartDate": "2024-06-01T00:00:00Z",
  "countdowns": {
    "total": 25,
    "active": 8,
    "completed": 17,
    "completionRate": 68.0
  },
  "heroPoints": 47,
  "currentStreak": 5,
  "notes": [
    {
      "id": "note123",
      "content": "Requested billing help",
      "adminEmail": "support@zhero.app",
      "createdAt": "2024-11-20T14:00:00Z"
    }
  ]
}
```

### Audit Log Entry
```json
{
  "id": "audit123",
  "timestamp": "2024-12-06T09:45:00Z",
  "adminId": "admin123",
  "adminEmail": "admin@zhero.app",
  "action": "user.disable",
  "targetType": "user",
  "targetId": "user456",
  "details": {
    "reason": "Spam activity reported"
  },
  "ip": "192.168.1.1"
}
```

---

## Performance Criteria

| Metric | Target |
|--------|--------|
| Dashboard load | < 1s |
| User list pagination | < 200ms |
| User detail load | < 300ms |
| Audit log query | < 500ms |
| Webhook processing | < 1s |
| Export CSV (1000 rows) | < 5s |

---

## Security Checklist

- [ ] Admin routes require authentication
- [ ] Role-based access enforced on all endpoints
- [ ] Sensitive data masked by default
- [ ] All actions logged to audit trail
- [ ] Sessions expire on inactivity
- [ ] Webhook signatures validated
- [ ] CSRF protection enabled
- [ ] Rate limiting on admin endpoints
- [ ] IP whitelist option available

---

## Definition of Done

- [ ] All scenarios pass
- [ ] Role-based access working correctly
- [ ] Dashboard metrics accurate
- [ ] User management complete
- [ ] LemonSqueezy webhooks processing
- [ ] Error monitoring functional
- [ ] Audit trail capturing all actions
- [ ] Performance targets met
- [ ] Security checklist complete
