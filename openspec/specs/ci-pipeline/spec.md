# ci-pipeline Specification

## Purpose

Defines the continuous verification behavior for the repository: which checks run automatically on every change, which conditions fail the run, and what artifacts the pipeline produces — so a green pipeline means the code is verified before it reaches `master`.

## Requirements

### Requirement: The pipeline runs on every push and pull request
The CI pipeline MUST run automatically on every push to `master` and every pull request targeting `master`, and MUST support manual workflow dispatch (used for production deploys), using the Node version pinned in `.nvmrc`. A run superseded on the same pull request MUST be cancelled; push-to-`master` runs MUST NOT be cancelled mid-run, so an in-flight deploy always completes.

#### Scenario: Pull request triggers a run
- **WHEN** a pull request targeting `master` is opened or receives a new commit
- **THEN** a pipeline run starts for that commit and its status appears on the pull request

#### Scenario: Superseded runs are cancelled
- **WHEN** a second commit is pushed to the same pull request while a run for the first commit is still in progress
- **THEN** the first run is cancelled and only the newest commit's run completes

#### Scenario: Push to master runs are not cancelled
- **WHEN** a second commit is pushed to `master` while a run for the first commit is still in progress
- **THEN** the first run completes rather than being cancelled

#### Scenario: Manual dispatch triggers a run
- **WHEN** a user manually dispatches the workflow with a target environment selected
- **THEN** a pipeline run starts for the chosen ref and deploys only to the selected target environment

### Requirement: Vulnerable production dependencies fail the pipeline
The pipeline MUST audit dependencies for known vulnerabilities. The run MUST fail when a production dependency has a high or critical severity vulnerability. The audit output MUST be visible in the run log regardless of outcome.

#### Scenario: High-severity vulnerability in a production dependency
- **WHEN** the audit step runs and a production dependency carries a high or critical vulnerability
- **THEN** the pipeline fails at the audit step and the log names the vulnerable package

#### Scenario: Vulnerabilities only in dev dependencies
- **WHEN** the only vulnerabilities found are in dev-only dependencies
- **THEN** the audit step passes (the full audit output remains visible in the log for review)

### Requirement: Lint and formatting drift fail the pipeline
The pipeline MUST run ESLint and a Prettier formatting check. The run MUST fail on any ESLint error and on any file whose formatting does not match the repository's Prettier configuration.

#### Scenario: Lint error blocks merge
- **WHEN** a pull request introduces code with an ESLint error
- **THEN** the pipeline fails at the lint step and reports the rule and location

#### Scenario: Unformatted file blocks merge
- **WHEN** a pull request contains a file that Prettier would reformat
- **THEN** the pipeline fails at the formatting step and lists the file

### Requirement: Type errors, test failures, and build failures fail the pipeline
The pipeline MUST run the type-check gate and unit tests together (the `test:ci` script) and MUST run a production build. The run MUST fail if the type-check fails, any test fails, or the build fails.

#### Scenario: Type error or test failure
- **WHEN** the codebase has a type error or a failing unit test
- **THEN** the pipeline fails at the test step and reports the file and failure

#### Scenario: Broken build
- **WHEN** the production build fails or does not produce an `index.html`
- **THEN** the pipeline fails at the build step

### Requirement: The pipeline publishes its build output
On a successful run, the pipeline MUST upload the production build directory as a downloadable workflow artifact, so any future deploy issue can be compared against exactly what CI built.

#### Scenario: Artifact available after a green run
- **WHEN** a pipeline run completes successfully
- **THEN** the run page offers the build directory as a downloadable artifact
