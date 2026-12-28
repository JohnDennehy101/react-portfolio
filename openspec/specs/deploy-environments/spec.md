# deploy-environments Specification

## Purpose

Defines the deployment environment topology for the site: a persistent staging environment that receives every merged change automatically, a production environment that only receives manually triggered deploys, ephemeral per-pull-request preview deploys, and the deployment visibility each environment must provide.

## Requirements

### Requirement: Staging environment deploys automatically from master
The pipeline MUST deploy to a persistent staging environment on every successful run triggered by a push to `master`, after all gates pass. The staging environment MUST be served from its own hosting site, separate from production, at the URL `staging.johndennehy.ie`. Pull request runs MUST NOT deploy to staging.

#### Scenario: Merge to master deploys to staging
- **WHEN** a run triggered by a push to `master` completes with every gate passing
- **THEN** the pipeline deploys that run's build output to the staging environment and `staging.johndennehy.ie` serves the new build

#### Scenario: Pull request run does not deploy to staging
- **WHEN** a run triggered by a pull request completes successfully
- **THEN** no staging deploy occurs and `staging.johndennehy.ie` continues serving the last merged build

#### Scenario: Failing gate on push to master does not deploy to staging
- **WHEN** a run triggered by a push to `master` fails any gate
- **THEN** no staging deploy occurs and staging remains on the last successful deploy

### Requirement: Production deploys only on manual trigger
The pipeline MUST deploy to the production environment (`johndennehy.ie`) only when a run is triggered manually via workflow dispatch with the production target selected, and only after all gates pass. Push and pull request runs MUST NOT deploy to production under any circumstances.

#### Scenario: Manual dispatch deploys to production
- **WHEN** a manually triggered run with the production target completes with every gate passing
- **THEN** the pipeline deploys that run's build output to production and `johndennehy.ie` serves the new build

#### Scenario: Push to master does not deploy to production
- **WHEN** a run triggered by a push to `master` completes successfully
- **THEN** no production deploy occurs and `johndennehy.ie` continues serving the last manually deployed build

#### Scenario: Manual dispatch with staging target does not deploy to production
- **WHEN** a manually triggered run targets the staging environment
- **THEN** the run deploys to staging only and no production deploy occurs

### Requirement: Pull requests get ephemeral preview deploys
The pipeline MUST deploy a successful pull request run's build output to an ephemeral preview environment unique to that pull request, separate from both staging and production. The preview MUST be destroyed or superseded when the pull request is closed or receives new commits.

#### Scenario: Pull request run deploys a preview
- **WHEN** a run triggered by a pull request completes with every gate passing
- **THEN** the pipeline deploys the build to a preview URL associated with that pull request and the URL is visible on the run

#### Scenario: New commit supersedes the preview
- **WHEN** a pull request that has a preview deploy receives a new commit
- **THEN** the new run's preview deploy replaces the previous preview for that pull request

### Requirement: Deploys are visible as GitHub Deployments
Every deploy the pipeline performs (preview, staging, production) MUST create a GitHub Deployment record tied to the deployed commit, with the environment name and the URL the build is live at, so the repository shows where each commit is deployed.

#### Scenario: Staging deploy is visible on the commit
- **WHEN** the pipeline deploys to staging
- **THEN** a GitHub Deployment record exists for the deployed commit naming the staging environment and `staging.johndennehy.ie`

#### Scenario: Preview deploy is visible on the pull request
- **WHEN** the pipeline deploys a pull request preview
- **THEN** a GitHub Deployment record exists for the pull request's head commit naming the preview environment and its URL
