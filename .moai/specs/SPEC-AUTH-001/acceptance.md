# SPEC-AUTH-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Successful User Registration

```gherkin
Feature: User Registration

Scenario: New user registers with valid credentials
  Given I am on the registration page
  And I have not registered before with email "test@example.com"
  When I enter email "test@example.com"
  And I enter password "SecurePass123"
  And I enter name "Test User"
  And I click the "Create Account" button
  Then I should see a success message "Check your email to verify your account"
  And a verification email should be sent to "test@example.com" within 30 seconds
  And my account status should be "pending_verification"

Scenario: User tries to register with existing email
  Given I am on the registration page
  And a user already exists with email "existing@example.com"
  When I enter email "existing@example.com"
  And I enter password "SecurePass123"
  And I click the "Create Account" button
  Then I should see an error message "An account with this email already exists"
  And no new account should be created

Scenario: User tries to register with weak password
  Given I am on the registration page
  When I enter email "new@example.com"
  And I enter password "weak"
  And I click the "Create Account" button
  Then I should see validation errors:
    | Field    | Error                                    |
    | Password | Must be at least 8 characters            |
    | Password | Must contain at least one uppercase letter |
    | Password | Must contain at least one number         |
```

---

### Scenario 2: Email Verification

```gherkin
Feature: Email Verification

Scenario: User verifies email with valid token
  Given I have registered with email "verify@example.com"
  And I received a verification email with a valid token
  When I click the verification link
  Then my account status should change to "active"
  And I should be redirected to the login page
  And I should see message "Email verified successfully. Please log in."

Scenario: User tries to verify with expired token
  Given I have registered with email "expired@example.com"
  And my verification token has expired (>24 hours old)
  When I click the verification link
  Then I should see error "Verification link has expired"
  And I should see option to "Resend verification email"
  And my account should remain "pending_verification"

Scenario: User resends verification email
  Given I have registered but not verified email "resend@example.com"
  And I am on the resend verification page
  When I enter email "resend@example.com"
  And I click "Resend Verification"
  Then a new verification email should be sent
  And the old verification token should be invalidated
  And I should see "Verification email sent"
```

---

### Scenario 3: User Login

```gherkin
Feature: User Login

Scenario: Verified user logs in successfully
  Given I have a verified account with email "user@example.com"
  And my password is "SecurePass123"
  When I go to the login page
  And I enter email "user@example.com"
  And I enter password "SecurePass123"
  And I click "Sign In"
  Then I should receive an access token
  And I should receive a refresh token
  And a session should be created in Redis
  And I should be redirected to the dashboard

Scenario: Unverified user tries to log in
  Given I have an unverified account with email "unverified@example.com"
  And my password is "SecurePass123"
  When I go to the login page
  And I enter email "unverified@example.com"
  And I enter password "SecurePass123"
  And I click "Sign In"
  Then I should see error "Please verify your email before logging in"
  And I should see option to "Resend verification email"
  And I should NOT receive any tokens

Scenario: User enters wrong password
  Given I have a verified account with email "user@example.com"
  When I enter email "user@example.com"
  And I enter password "WrongPassword"
  And I click "Sign In"
  Then I should see error "Invalid email or password"
  And the failed attempt should be logged
```

---

### Scenario 4: Rate Limiting

```gherkin
Feature: Rate Limiting

Scenario: User gets rate limited after failed attempts
  Given I am on the login page
  When I attempt to login 5 times with wrong password for "target@example.com"
  And I attempt a 6th login
  Then I should see error "Too many login attempts. Please try again in 15 minutes."
  And the login form should be disabled
  And even correct credentials should be rejected until cooldown

Scenario: Rate limit resets after cooldown
  Given I was rate limited for email "target@example.com"
  And 15 minutes have passed
  When I attempt to login with correct credentials
  Then the login should succeed
  And my rate limit counter should be reset
```

---

### Scenario 5: Session Management

```gherkin
Feature: Session Management

Scenario: Access token expires and auto-refreshes
  Given I am logged in with valid tokens
  And my access token is about to expire (within 5 minutes)
  When I make an API request
  Then the system should automatically refresh my access token
  And I should receive a new access token
  And my request should succeed without interruption

Scenario: User logs out
  Given I am logged in with valid session
  When I click "Sign Out"
  Then my refresh token should be invalidated
  And my Redis session should be deleted
  And my client-side tokens should be cleared
  And I should be redirected to login page

Scenario: User logs out from all devices
  Given I am logged in on multiple devices
  When I click "Sign Out All Devices"
  Then all my sessions should be invalidated
  And all my refresh tokens should be revoked
  And I should be logged out on all devices
```

---

### Scenario 6: Password Reset

```gherkin
Feature: Password Reset

Scenario: User requests password reset
  Given I have a verified account with email "reset@example.com"
  And I am on the "Forgot Password" page
  When I enter email "reset@example.com"
  And I click "Send Reset Link"
  Then a password reset email should be sent
  And the reset token should be valid for 1 hour
  And I should see "Check your email for reset instructions"

Scenario: User resets password with valid token
  Given I have requested a password reset
  And I received an email with valid reset token
  When I click the reset link
  And I enter new password "NewSecure456"
  And I confirm password "NewSecure456"
  And I click "Reset Password"
  Then my password should be updated
  And all my existing sessions should be invalidated
  And I should be redirected to login with message "Password reset successful"

Scenario: User tries to reset with expired token
  Given I have a password reset token that is expired (>1 hour)
  When I click the reset link
  Then I should see error "Reset link has expired"
  And I should see option to "Request new reset link"
```

---

## Edge Cases

### Edge Case 1: Concurrent Registration

```gherkin
Scenario: Two users try to register with same email simultaneously
  Given two users are on the registration page
  And both enter email "race@example.com"
  When both click "Create Account" at the same time
  Then only one account should be created
  And the other user should see "Email already registered"
```

### Edge Case 2: Token Reuse

```gherkin
Scenario: User tries to reuse verification token
  Given I verified my email using token "abc123"
  When I try to use the same verification link again
  Then I should see "This link has already been used"
  And I should be redirected to login
```

### Edge Case 3: Unicode in Names

```gherkin
Scenario: User registers with unicode characters in name
  Given I am on the registration page
  When I enter name "日本語ユーザー"
  And I complete registration
  Then my name should be stored correctly
  And displayed correctly in the UI
```

---

## Security Acceptance Criteria

| Criteria | Requirement | Verification |
|----------|-------------|--------------|
| Password Storage | bcrypt with cost 12 | Check hash prefix `$2a$12$` |
| Token Signing | HMAC-SHA256 minimum | Verify JWT algorithm |
| HTTPS Only | All auth endpoints | Certificate validation |
| Cookie Security | HttpOnly, Secure, SameSite=Strict | Browser dev tools |
| Error Messages | No information leakage | "Invalid email or password" only |
| Timing Attacks | Constant-time comparison | Measure response times |

---

## Performance Acceptance Criteria

| Metric | Target | Measurement |
|--------|--------|-------------|
| Registration | < 2s response | Load testing |
| Login | < 500ms (p95) | APM monitoring |
| Token validation | < 50ms (p95) | Middleware timing |
| Session lookup | < 10ms (p95) | Redis metrics |

---

## Definition of Done Checklist

- [ ] All scenarios pass automated tests
- [ ] Security criteria verified
- [ ] Performance targets met
- [ ] Code review completed
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] QA sign-off
