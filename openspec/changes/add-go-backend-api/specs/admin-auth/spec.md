# Spec Delta

## Purpose

Authenticates the single administrator and protects every admin operation with token-based authorization.

## ADDED Requirements

### Requirement: Admin bootstrap via CLI
The system SHALL provide a CLI command that creates the admin account from an email address and password, and SHALL refuse to create a second admin account while one exists.

#### Scenario: First run creates the admin
- **WHEN** the create-admin command runs while no admin exists
- **THEN** the admin account is created with the given credentials

#### Scenario: Second run refuses
- **WHEN** the create-admin command runs while an admin already exists
- **THEN** it exits with an error and changes nothing

### Requirement: Passwords never stored in plaintext
The system SHALL store the admin password only as a salted adaptive hash and MUST NOT persist or log the plaintext.

#### Scenario: Inspecting stored credentials
- **WHEN** the stored admin credential record is examined
- **THEN** it contains a salted hash, not the plaintext password

### Requirement: Login issues tokens
The system SHALL issue an access token and a refresh token on valid admin credentials at `POST /api/v1/auth/login`.

#### Scenario: Valid credentials
- **WHEN** the registered email and correct password are submitted
- **THEN** the response is 200 with an access token and a refresh token

#### Scenario: Invalid credentials
- **WHEN** a wrong password or unknown email is submitted
- **THEN** the response is 401 with a generic error that does not reveal which field was wrong

### Requirement: Admin endpoints require a valid token
All admin operations SHALL reject requests that do not carry a valid, unexpired access token.

#### Scenario: Missing token
- **WHEN** an admin endpoint is called without an Authorization header
- **THEN** the response is 401 with the JSON error contract

#### Scenario: Expired or malformed token
- **WHEN** an admin endpoint is called with an expired or malformed access token
- **THEN** the response is 401

### Requirement: Refresh token rotation
The system SHALL issue a new token pair at `POST /api/v1/auth/refresh` in exchange for a valid refresh token, and SHALL invalidate the presented refresh token afterward.

#### Scenario: Successful refresh
- **WHEN** a valid refresh token is presented
- **THEN** the response contains a new access token and a new refresh token

#### Scenario: Replay of a rotated refresh token
- **WHEN** a refresh token that has already been used for a refresh is presented again
- **THEN** the response is 401

#### Scenario: Unknown refresh token
- **WHEN** a refresh token that was never issued is presented
- **THEN** the response is 401

### Requirement: Password change invalidates sessions
The system SHALL let the authenticated admin change their password via the password-change endpoint and SHALL reject all outstanding refresh tokens afterward.

#### Scenario: Password changed
- **WHEN** the admin changes their password
- **THEN** outstanding refresh tokens are rejected on their next use, and the new password is required for the next login
