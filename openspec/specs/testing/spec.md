# testing Specification

## Purpose

Defines what automated test behavior MUST exist after the test-runner migration, so `npm test` remains a single, reliable gate that exercises the real app.

## Requirements

### Requirement: Test suite runs in one command and passes
The `npm test` command MUST run the entire test suite in a DOM-emulated environment, in watch mode during development and exit-capable (non-watch) form in CI, and the full suite MUST pass.

#### Scenario: Test run passes
- **WHEN** the test suite runs via `npm test`
- **THEN** all tests pass with a zero exit code

#### Scenario: DOM assertions supported
- **WHEN** a test asserts on rendered DOM content
- **THEN** standard DOM matchers (for example "to be in the document", "to have text content") are available

### Requirement: App smoke test renders the real entry
The suite MUST include at least one smoke test that mounts the actual application entry (with routing) in memory and asserts that the app renders its primary content, verifying the entry is not broken by dependency or tooling changes.

#### Scenario: App renders in test environment
- **WHEN** the smoke test runs
- **THEN** the application entry mounts without throwing and site chrome (header or footer content) is present in the rendered output

#### Scenario: Smoke test uses in-memory routing
- **WHEN** the smoke test renders the app
- **THEN** no real browser URL is required (routing is exercised with an in-memory history) so the test passes in a DOM-emulated environment

### Requirement: Broken default test is removed
The CRA-generated test that imports a non-existent `App` module MUST NOT remain; it is replaced by the smoke test above.

#### Scenario: No dangling references
- **WHEN** the test suite runs
- **THEN** no test imports a module that does not exist and no module-resolution error occurs
