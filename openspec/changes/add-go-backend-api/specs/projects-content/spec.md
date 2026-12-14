# Spec Delta

## Purpose

Serves portfolio project content publicly and lets the admin manage it, replacing the bundled projects JSON.

## ADDED Requirements

### Requirement: Public project listing
The system SHALL serve the full ordered list of projects at `GET /api/v1/projects` without authentication.

#### Scenario: Fetching the portfolio list
- **WHEN** `GET /api/v1/projects` is called
- **THEN** the response is 200 with all projects in the configured display order

### Requirement: Public project detail by slug
The system SHALL serve a single project at `GET /api/v1/projects/{slug}` without authentication, and return 404 for an unknown slug.

#### Scenario: Known slug
- **WHEN** a project's slug is requested
- **THEN** the response is 200 with that project's full content

#### Scenario: Unknown slug
- **WHEN** a slug that matches no project is requested
- **THEN** the response is 404 with the JSON error contract

### Requirement: Project data model
Each project served by the API SHALL carry the fields of the current portfolio data model — title, overview, description, categories, technologies, responsive hero and preview image references, and external web/code links.

#### Scenario: Field completeness
- **WHEN** a project is fetched
- **THEN** the response body includes title, overview, description, categories, technologies, image references, and links

### Requirement: Unique stable slugs
Each project SHALL have a unique slug that remains stable across content edits, and creation or update that collides with an existing slug SHALL be rejected.

#### Scenario: Duplicate slug on create
- **WHEN** an admin creates a project with a slug already in use
- **THEN** the response is 400 with a validation error naming the slug

### Requirement: Admin project CRUD
The system SHALL let an authenticated admin create, update, and delete projects via the admin projects endpoints, with field validation on create and update.

#### Scenario: Create
- **WHEN** a valid project is posted to the admin projects endpoint with a valid token
- **THEN** the response is 201 with the created project

#### Scenario: Update
- **WHEN** an existing project is updated with a valid token
- **THEN** the response is 200 with the updated project

#### Scenario: Delete
- **WHEN** a project is deleted with a valid token
- **THEN** the response is 204 and the project no longer appears in public responses

#### Scenario: Unauthenticated write
- **WHEN** a project create, update, or delete is attempted without a valid token
- **THEN** the response is 401

#### Scenario: Invalid payload
- **WHEN** a project is created or updated with required fields missing
- **THEN** the response is 400 with validation errors naming the fields

### Requirement: Project ordering
The system SHALL persist an admin-controlled display order, and the public listing SHALL reflect it.

#### Scenario: Reordering
- **WHEN** the admin changes the display order of projects
- **THEN** subsequent public listings return the projects in the new order
