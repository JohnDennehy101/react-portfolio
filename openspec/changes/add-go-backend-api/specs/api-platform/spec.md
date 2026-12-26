# Spec Delta

## Purpose

Defines the HTTP runtime behavior all API endpoints share: route prefix, error contract, health reporting, CORS, rate limiting, and configuration.

## ADDED Requirements

### Requirement: Versioned API prefix
All API endpoints SHALL be served under the `/api/v1` prefix.

#### Scenario: Request to a versioned endpoint
- **WHEN** a client requests any API endpoint with the `/api/v1` prefix
- **THEN** the request is handled by the API service

#### Scenario: Request outside the prefix
- **WHEN** a client requests an API path outside `/api/v1`
- **THEN** the response is a 404 JSON error

### Requirement: Health endpoint
The system SHALL expose an unauthenticated health endpoint at `GET /api/v1/health` that reports service readiness without exposing configuration details.

#### Scenario: Healthy service
- **WHEN** `GET /api/v1/health` is requested while the service is running
- **THEN** the response is 200 with a JSON body indicating healthy status

### Requirement: JSON error contract
All API error responses SHALL be JSON objects carrying a machine-readable code and a human-readable message, with an HTTP status matching the failure.

#### Scenario: Malformed request body
- **WHEN** a client sends a request with an invalid JSON body to a JSON endpoint
- **THEN** the response is 400 with a JSON error object

#### Scenario: Unhandled error
- **WHEN** request handling fails unexpectedly
- **THEN** the response is 500 with a JSON error object that does not include internal details such as stack traces

### Requirement: CORS restricted to configured origins
The system SHALL answer CORS preflights and add CORS response headers only for the configured frontend origins, and SHALL NOT add them for any other origin.

#### Scenario: Allowed origin
- **WHEN** a browser request arrives with an Origin matching a configured frontend origin
- **THEN** the response includes CORS headers permitting that origin

#### Scenario: Disallowed origin
- **WHEN** a request arrives with an Origin not in the configured origins
- **THEN** the response includes no CORS permissions for that origin

### Requirement: Per-IP rate limiting on public endpoints
The system SHALL apply per-client rate limits to unauthenticated endpoints and respond 429 with the JSON error contract when a limit is exceeded.

#### Scenario: Limit exceeded
- **WHEN** a single client exceeds the configured rate limit on a public endpoint
- **THEN** the response is 429 with a JSON error body

### Requirement: Environment-based configuration
The system SHALL read its configuration — listen address, frontend origins, database location, JWT secret, SMTP settings, third-party credentials, and notification recipient — from environment variables, and SHALL fail fast at startup when a required value is missing.

#### Scenario: Startup with missing required configuration
- **WHEN** the service starts without a required configuration value
- **THEN** it exits with a startup error naming the missing value

#### Scenario: Startup with complete configuration
- **WHEN** the service starts with all required values present
- **THEN** it begins serving requests using those values
