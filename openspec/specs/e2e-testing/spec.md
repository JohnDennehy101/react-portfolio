# e2e-testing Specification

## Purpose

Defines the end-to-end smoke suite that verifies a deployed build in a real browser: what the suite covers, that it runs against a configurable target URL, and that it gates both the staging and production deploy paths.

## Requirements

### Requirement: A Playwright smoke suite exists and runs in one command
The repository MUST contain a Playwright end-to-end smoke suite that runs via a single npm script, executes in a real Chromium browser, and targets a base URL supplied at run time (defaulting to a local preview server) so the same suite can run against local, preview, staging, and production deployments.

#### Scenario: Suite runs against a supplied base URL
- **WHEN** the e2e script runs with a base URL pointing at a deployed environment
- **THEN** the suite executes against that environment and exits non-zero if any test fails

#### Scenario: Suite defaults to local
- **WHEN** the e2e script runs without a base URL override
- **THEN** the suite targets a locally served build so it is runnable on a developer machine

### Requirement: The smoke suite covers the site's critical paths
The smoke suite MUST verify, at minimum: the home page renders its primary content, navigation reaches the portfolio, project detail, and contact pages, and a project detail page renders project content. The suite MUST NOT depend on third-party backends that are outside this repository's control.

#### Scenario: Home page renders
- **WHEN** the suite visits the root path of the target environment
- **THEN** the home page's primary heading or hero content is visible

#### Scenario: Navigation reaches all primary pages
- **WHEN** the suite navigates using the site's own navigation
- **THEN** the portfolio, project detail, and contact pages each render without error

### Requirement: The suite gates the staging deploy
The pipeline MUST run the smoke suite against the staging environment immediately after each staging deploy. A suite failure MUST fail the run, so a build that breaks the deployed site never goes unnoticed on staging.

#### Scenario: Staging deploy passes smoke tests
- **WHEN** a staging deploy completes and the smoke suite passes against `staging.johndennehy.ie`
- **THEN** the run succeeds

#### Scenario: Staging deploy fails smoke tests
- **WHEN** a staging deploy completes and the smoke suite fails against `staging.johndennehy.ie`
- **THEN** the run fails and reports which smoke test failed

### Requirement: The suite verifies production after a manual deploy
The pipeline MUST run the smoke suite against the production environment immediately after each manual production deploy. A suite failure MUST fail the run, so a bad production deploy is detected and visible immediately rather than discovered by visitors.

#### Scenario: Production deploy passes smoke tests
- **WHEN** a manual production deploy completes and the smoke suite passes against `johndennehy.ie`
- **THEN** the run succeeds

#### Scenario: Production deploy fails smoke tests
- **WHEN** a manual production deploy completes and the smoke suite fails against `johndennehy.ie`
- **THEN** the run fails and reports which smoke test failed, making the bad deploy visible in the run log
