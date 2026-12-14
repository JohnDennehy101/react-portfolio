# Spec Delta

## Purpose

Receives contact form submissions from visitors, notifies the admin by email, and provides an authenticated inbox.

## ADDED Requirements

### Requirement: Public contact submission
The system SHALL accept contact submissions at `POST /api/v1/contact` with a name, a reply-to email address, and a message, without authentication.

#### Scenario: Successful submission
- **WHEN** a valid name, email, and message are posted
- **THEN** the response is 201 and the message is stored

#### Scenario: Validation failure
- **WHEN** a submission is posted with a missing field, a malformed email, or a message outside the configured length bounds
- **THEN** the response is 400 with validation errors naming the fields

#### Scenario: Rate limit exceeded
- **WHEN** the same client submits more messages than the configured public rate limit allows
- **THEN** the response is 429 and no message is stored for the rejected request

### Requirement: Email notification on submission
On each accepted submission the system SHALL send a notification email to the configured admin address, and a mail delivery failure SHALL NOT fail the submission or lose the stored message.

#### Scenario: Notification sent
- **WHEN** a contact submission is accepted
- **THEN** a notification email containing the submitter's name, email, and message is sent to the configured admin address

#### Scenario: SMTP failure tolerated
- **WHEN** the mail provider is unreachable while a submission is accepted
- **THEN** the response is still 201 and the message remains stored

### Requirement: Admin contact inbox
The system SHALL let an authenticated admin list stored messages newest-first, mark messages as read, and delete messages.

#### Scenario: List
- **WHEN** the admin inbox endpoint is called with a valid token
- **THEN** the response is 200 with messages newest first, each with its read state

#### Scenario: Mark read
- **WHEN** the admin marks a message as read
- **THEN** subsequent listings show that message as read

#### Scenario: Delete
- **WHEN** the admin deletes a message
- **THEN** the response is 204 and the message no longer appears in listings

#### Scenario: Unauthenticated inbox access
- **WHEN** the inbox endpoints are called without a valid token
- **THEN** the response is 401
