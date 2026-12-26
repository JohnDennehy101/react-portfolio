# Spec Delta

## Purpose

Serves the structured CV that powers the site's about section and lets the admin maintain it without a release.

## ADDED Requirements

### Requirement: Public CV read
The system SHALL serve the current CV document at `GET /api/v1/cv` without authentication.

#### Scenario: Fetching the CV
- **WHEN** `GET /api/v1/cv` is called
- **THEN** the response is 200 with the structured CV document

### Requirement: Structured CV document
The CV document SHALL be structured into typed sections — at minimum a profile summary, experience entries, education entries, and skill groups — so consumers can render each section deliberately.

#### Scenario: Section structure
- **WHEN** the CV document is fetched
- **THEN** the body contains profile, experience, education, and skills sections, each with their content

### Requirement: Admin CV update
The system SHALL let an authenticated admin replace the whole CV document, and SHALL reject unauthenticated or structurally invalid updates.

#### Scenario: Valid update
- **WHEN** a well-formed CV document is submitted with a valid token
- **THEN** the response is 200 and subsequent public reads return the updated document

#### Scenario: Invalid structure
- **WHEN** a CV document missing the required section structure is submitted
- **THEN** the response is 400 with a validation error

#### Scenario: Unauthenticated update
- **WHEN** a CV update is attempted without a valid token
- **THEN** the response is 401
