# Spec Delta

## Purpose

Defines the public engineering-story page: a data-driven `/how-its-built` route documenting the site's own architecture, CI/CD and deploy environments, testing strategy, data layer, ML experiment status, and roadmap — with authored diagrams and factual details drawn from shared site config so the page cannot drift from reality or overclaim.

## ADDED Requirements

### Requirement: The engineering story page renders from structured data
The `/how-its-built` route MUST render sections covering architecture and stack, CI/CD and deploy environments, testing strategy, data layer and flow, the ML experiment, and a roadmap — all sourced from the site's structured content data with no hardcoded prose in page components.

#### Scenario: Page renders all sections
- **WHEN** a visitor loads `/how-its-built`
- **THEN** each section renders with its content from the structured data

#### Scenario: Content update propagates
- **WHEN** an entry in the structured content data changes
- **THEN** the page reflects the change on the next build with no component edits

### Requirement: Diagrams render from data
Each section that references a diagram MUST render the image from the path in the structured content data.

#### Scenario: Diagram renders from data
- **WHEN** a section's data includes a diagram image path
- **THEN** the diagram image displays within that section

### Requirement: Deploy environment facts come from shared site config
The deploy environments section MUST render environment names and URLs from the shared site configuration rather than restating them in page prose.

#### Scenario: Environments render from site config
- **WHEN** a visitor loads the CI/CD and deploy environments section
- **THEN** each environment's name and URL render from the shared site configuration

### Requirement: The ML experiment section reports honest status
The ML experiment section MUST render a status (planned, in progress, or complete) and MUST link to the full report only when one exists.

#### Scenario: Report link absent until report exists
- **WHEN** the ML experiment status is planned or in progress
- **THEN** the section states the status without linking to a report

#### Scenario: Report link present when complete
- **WHEN** the ML experiment status is complete and a report URL is configured
- **THEN** the section links to the full report

### Requirement: Existing behavior is preserved
All existing routes, navigation, and page behavior MUST keep working after the new page and nav link are added.

#### Scenario: Existing smoke suite passes
- **WHEN** the end-to-end smoke suite runs after the change
- **THEN** its existing assertions still pass, plus new assertions for the `/how-its-built` route and nav link
