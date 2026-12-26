# Proposal

## Why

The CI pipeline currently deploys straight to production (`johndennehy.ie`) on every push to `master`, so there is no environment separation: unproven code reaches the public site with no staging step and no end-to-end verification of a deployed build. Separating staging from production — automatic staging deploys verified by Playwright, manual production deploys — demonstrates real CI/CD discipline and gives a safe place to validate releases.

## What Changes

- **BREAKING** (deploy behavior): a push to `master` no longer deploys to production. It deploys to a new staging environment at `staging.johndennehy.ie` (a second Netlify site). Production (`johndennehy.ie`) deploys only via a manual `workflow_dispatch` run of the pipeline.
- Add a Playwright end-to-end smoke suite to the repo (`@playwright/test`, new `e2e/` directory, new `test:e2e` script). The suite runs against a configurable base URL: against staging after every staging deploy (blocking the run on failure) and against production after every manual production deploy.
- Add per-pull-request preview deploys (ephemeral Netlify preview sites), restoring the deploy previews lost when Netlify auto-publish was disabled. Preview deploys are separate from the persistent staging environment.
- Add deployment visibility: each deploy creates a GitHub Deployment with its environment URL, so commits and the Actions UI show where each build is live (preview / staging / production).
- Add a pipeline status badge to `README.md`.
- The pipeline gains a `workflow_dispatch` trigger with an input selecting the target environment (`staging` or `production`); the existing push/PR triggers are unchanged.
- **Out of scope**: GitHub Environment protection rules / required reviewers on production deploys (considered and rejected — manual dispatch alone is the gate), rollback automation, backend/API deployment (the planned Go backend is unaffected; this change must not foreclose deploying it later), blue-green or canary strategies.

## Capabilities

### New Capabilities

- `deploy-environments`: Deployment topology and trigger behavior — the persistent staging environment (auto-deploy on merge to `master`), the production environment (manual deploy only), ephemeral per-PR preview deploys, and deployment visibility (GitHub Deployments with environment URLs).
- `e2e-testing`: The Playwright end-to-end smoke suite — what it covers, that it runs against a configurable base URL, and that it gates staging and production deploys.

### Modified Capabilities

- `ci-pipeline`: The trigger requirement gains manual `workflow_dispatch`; the requirement "Production deploys only from a green pipeline run on master" is removed (deploy topology moves to `deploy-environments`).

## Impact

- **Files**: `.github/workflows/ci.yml` (restructured into gated jobs: checks → preview/staging deploy → e2e → manual production deploy), `package.json` (new `test:e2e` script, `@playwright/test` devDependency), `e2e/` (new smoke suite + Playwright config), `README.md` (badge, environments documentation), `AGENTS.md` (commands), `.gitignore` (Playwright artifacts).
- **Dependencies**: `@playwright/test` plus a one-time `npx playwright install chromium` (CI installs the browser with `--with-deps`).
- **Systems**:
  - Netlify: a second site for staging with the custom domain `staging.johndennehy.ie` (DNS CNAME record to configure manually); production site unchanged. New GitHub secrets: `NETLIFY_STAGING_SITE_ID` (existing `NETLIFY_SITE_ID` becomes the production site).
  - GitHub: `workflow_dispatch` enabled by the workflow file; Deployments API used via `actions/github-script` or CLI — no new secrets beyond Netlify's.
- **Risks**: DNS propagation delay for `staging.johndennehy.ie` (mitigation: Netlify provides a fallback `*.netlify.app` URL used until the custom domain is verified); Playwright browser install adds CI time (mitigation: cache the browser binary between runs); the in-flight `add-go-backend-api` change restructures the repo into `frontend/` + `backend/` — this change's tasks must apply cleanly against either layout (paths noted at apply time).
