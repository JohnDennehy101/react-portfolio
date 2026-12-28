# Spec Delta

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Production deploys only from a green pipeline run on master
**Reason**: Deploy topology moves to the `deploy-environments` capability. A push to `master` now deploys to the staging environment, not production; production deploys only via manual workflow dispatch. Keeping this requirement in `ci-pipeline` would contradict the new environment separation.
**Migration**: See `deploy-environments` requirements "Staging environment deploys automatically from master" and "Production deploys only on manual trigger", and `e2e-testing` requirements "The suite gates the staging deploy" and "The suite verifies production after a manual deploy".
