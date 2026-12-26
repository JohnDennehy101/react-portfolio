# Design

## Context

The `add-github-actions-ci` change (archived) leaves the repo with a single-job workflow (`.github/workflows/ci.yml`): gates (audit, format, lint, `test:ci`, build), artifact upload of `build/`, and a final step deploying to production on push to `master` via `netlify-cli deploy --prod` with `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` secrets. Netlify auto-publish is disabled on the production site (manual follow-up from that change). The site is a static Vite build (`build/`) with four routes (`/`, `/portfolio`, `/portfolio/:id`, `/contact`) and hardcoded content — no runtime backend yet. The in-flight `add-go-backend-api` change will restructure the repo into `frontend/` + `backend/`; this design must not foreclose adding a backend deploy job later. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Environment separation a recruiter can see in the Actions UI: automatic staging deploys, manual-only production deploys, per-PR previews, each with a visible URL.
- Every deployed build is verified in a real browser (Playwright) after deploy, on staging and production.
- Deploy jobs publish the exact artifact the `checks` job built and verified — never a rebuild.
- The workflow stays extensible: a future Go backend deploy job can be added without restructuring.

**Non-Goals:**
- GitHub Environment protection rules / required reviewers on production — considered and rejected; manual dispatch is the gate.
- Auto-rollback on failed post-deploy smoke tests (a red run is the detection mechanism; rollback is a manual re-dispatch of a known-good commit).
- E2E against PR previews — considered and rejected; the suite targets staging and production per the specs.
- Backend/API deployment.

## Decisions

### D1: Two Netlify sites, staging site not linked to the repo
Staging is a second Netlify site with its own site ID (`NETLIFY_STAGING_SITE_ID` secret; the existing `NETLIFY_SITE_ID` becomes production's). The staging site is created **without linking the GitHub repo**, so Netlify auto-publish cannot exist on it — the pipeline is the only deploy path by construction, no manual setting to forget. The custom domain `staging.johndennehy.ie` is attached to the staging site (DNS CNAME → the site's `*.netlify.app` domain, manual step; until DNS propagates, the `*.netlify.app` URL serves as fallback).
Alternatives: one site with branch deploys (`master--site.netlify.app` as "staging") — rejected: branch subdomains are Netlify-internal URLs, not a real custom domain, and mix preview/staging concerns on one site; a third site for previews — rejected: unnecessary, alias deploys on the staging site cover previews (D4).

### D2: Workflow restructured into gated jobs, artifact passed between them
The single `checks` job keeps all existing gates and the artifact upload; its inline production-deploy step is removed. New downstream jobs, each `needs: checks` and each downloading the `build` artifact (`actions/download-artifact`) so the deployed directory is byte-identical to what the gates verified:
- `deploy-preview` — runs on `pull_request` only.
- `deploy-staging` — runs on push to `master`, or on `workflow_dispatch` with target `staging`.
- `deploy-production` — runs on `workflow_dispatch` with target `production` only.

Each deploy job checks out the repo (for the e2e suite), sets up Node, downloads the artifact, deploys, records a GitHub Deployment (D6), then runs the smoke suite against the live URL (D5). Jobs (not steps) give per-environment status in the Actions UI — the recruiter-visible separation — and let a future backend deploy job slot in beside them. `permissions` gains `deployments: write` (D6); `contents: read` is unchanged.
Alternatives: one job with conditional steps — rejected: environment status is muddled in the UI and a future backend job would force restructuring anyway; rebuilding in each deploy job instead of downloading the artifact — rejected: the deployed output would not be the verified one.
Implementation note (added during apply, D8): the step sequence shared by the three deploy jobs lives in a composite action, `.github/actions/deploy`; each job is reduced to checkout plus one composite call with environment-specific inputs. Deploys pass `--no-build`: `netlify.toml` declares `command = "npm run build"`, and netlify-cli runs that build command during `deploy` even when `--dir` is given, unless told otherwise — the pre-existing production deploy only worked because it ran after `npm ci` (a silent redundant rebuild). `--no-build` makes every deploy publish exactly the CI-built artifact and removes any dependence on `node_modules` being installed in the deploy job.

### D3: Manual dispatch with a target input
`on: workflow_dispatch` gains a required `choice` input `target` with options `staging` / `production`. Job `if` conditions key off `github.event.inputs.target`. Concurrency is unchanged (`ci-${{ github.ref }}`, cancel only for PRs): manual runs on `master` share the push group and are never cancelled mid-deploy, so two rapid manual production deploys serialize rather than interleave.
Alternatives: two separate workflow files (one per environment) — rejected: duplicates the gate sequence and drifts; GitHub Environments with required reviewers — rejected (non-goal), the input plus manual dispatch is the gate.

### D4: PR previews as alias deploys on the staging site
`deploy-preview` runs `netlify deploy --dir=build --alias=pr-<number> --message "preview PR #<number> ${{ github.sha }}"` (no `--prod`) against the staging site, producing `pr-<number>--<staging-site>.netlify.app`. A new commit on the same PR reuses the alias, so the preview is superseded automatically; a closed PR's preview simply stops being updated (cleanup optional, not automated).
Alternatives: Netlify's built-in deploy previews — unavailable, they require auto-publish/repo linking which is deliberately disabled; a dedicated previews site — rejected in D1.

### D5: Playwright smoke suite, base URL injected, gating post-deploy
New devDependency `@playwright/test`, config at `playwright.config.ts`, tests in `e2e/`. The config reads `PLAYWRIGHT_BASE_URL` (default `http://localhost:4173` with a `webServer` running `npm run preview`) so the same suite runs locally and against any deployed URL; in CI the env var points at the just-deployed environment and no web server is started. Chromium only (one browser keeps CI time and flake surface down). CI installs the browser with `npx playwright install --with-deps chromium` and caches `~/.cache/ms-playwright` keyed on the Playwright version. New script `"test:e2e": "playwright test"`.
Suite scope (smoke, not exhaustive): home page renders primary content; site navigation reaches `/portfolio`, a project detail page, and `/contact`; project detail renders project content. The contact form is **not** submitted (it would send a real email); only page render is asserted. No dependence on external backends.
Gating: `deploy-staging` runs the suite against the staging URL after deploy; `deploy-production` against `johndennehy.ie` after deploy. A failure fails the run — detection, not rollback (non-goal). Netlify deploys are atomic, so the URL is live as soon as the deploy step exits; no wait/poll needed.
Alternatives: Cypress — rejected: Playwright's baseURL injection and trace viewer are a better fit and it is the more common 2026 choice on a CV; running e2e before deploy against `vite preview` — rejected: it would not verify the deployed artifact (headers, redirects, DNS), which is the point of post-deploy verification.

### D6: GitHub Deployments for visibility
Each deploy job creates a GitHub Deployment via `actions/github-script` (`repos.createDeployment` + `createDeploymentStatus`) tied to the deployed SHA: environment `preview` (transient, `production_environment: false`) with the preview URL, `staging` with `staging.johndennehy.ie`, `production` (production environment) with `johndennehy.ie`. Statuses carry `environment_url`, so commits and PRs show where each build is live.
Alternatives: commit statuses only — rejected: statuses don't model environments or URLs; Netlify's own deploy notifications — rejected: they don't surface in GitHub's UI.

### D7: README badge and docs
Standard Actions workflow badge for `CI` plus a short "Environments" section in `README.md` documenting the three environments, their URLs, and how to trigger a production deploy (Actions → CI → Run workflow → target `production`). `AGENTS.md` gains the `test:e2e` command.

### D8: Shared deploy logic as a composite action (added during apply)
The three deploy jobs initially duplicated ~80% of their steps (setup-node, artifact download, deploy, Deployment record, and — for staging/production — npm ci, browser cache/install, smoke tests). The shared sequence now lives in a composite action at `.github/actions/deploy/action.yml` with inputs `environment`, `site-id`, `netlify-auth-token`, `deploy-args`, `message`, `url` (optional; captured from the deploy JSON output when empty), `transient`, `production-environment`, and `run-smoke-tests`, plus a `url` output. Each calling job keeps only its `if`/`needs`/timeout and a checkout step — checkout must stay in the job because a local action reference (`uses: ./.github/actions/deploy`) requires the repo to be present on the runner before the action itself can load. Secrets reach the composite as explicit inputs (composite actions have no direct secrets context).
Alternatives: a reusable workflow (`workflow_call`) — rejected: heavier machinery (separate job definitions, secrets inheritance) for what is a step sequence, not a job; YAML anchors — not supported by GitHub's workflow parser.
Trade-offs accepted: composite inputs are untyped strings, so booleans are `'true'`/`'false'` comparisons and the netlify flags travel as a single `deploy-args` string; the GitHub Deployment script reads its parameters from env vars rather than expression interpolation to stay generic. [Risk] `actions/cache` inside a composite relies on nested-action post steps — if the browser cache misbehaves there, move the cache/install/smoke-test steps back into the two calling jobs (task 4.3 verification will surface this).
Version correction (during apply): `actions/cache` is pinned at **v6**, not v7 — cache has no v7 release (majors are v4/v5/v6, latest v6.1.0); the first CI run rejected `actions/cache@v7` at action-resolution time, and the releases page confirmed v6 as the newest major. The other pins (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `download-artifact@v7`, `github-script@v7`) were verified to exist. Note GitHub resolves every action ref in a job before evaluating step `if:` conditions, so an invalid pin fails even jobs where the step would be skipped.

## Risks / Trade-offs

- [DNS propagation for `staging.johndennehy.ie` delays the custom domain] → Mitigation: Netlify issues the `*.netlify.app` URL immediately; e2e and deployment records use whichever URL is live, and the custom domain is a manual verification task, not a pipeline blocker.
- [Playwright browser install slows CI] → Mitigation: cache `~/.cache/ms-playwright` keyed on the lockfile's Playwright version; deploy jobs get `timeout-minutes: 15` (checks stays at 10).
- [Post-deploy smoke failure leaves a bad build live on staging/prod] → Accepted: detection via red run + GitHub Deployment status; rollback is re-dispatching a known-good SHA (documented in README). Auto-rollback is a possible future change.
- [Flaky e2e erodes trust in the pipeline] → Mitigation: smoke suite only (no forms, no third parties), single browser, no network dependencies beyond the site itself; trace retention on failure (`retain-on-failure`) for debugging.
- [Secrets sprawl across two sites] → `NETLIFY_AUTH_TOKEN` is shared (account-level token); only the site IDs differ. A missing/wrong `NETLIFY_STAGING_SITE_ID` fails the deploy step loudly before any deploy occurs.
- [Conflict with in-flight `add-go-backend-api` monorepo restructure] → Mitigation: tasks note that paths (`build/`, `e2e/`, script working directories) adjust at apply time depending on which change lands first; the job-per-environment structure (D2) is deliberately compatible with a future `deploy-backend` job.
- [Preview alias deploys accumulate on the staging site] → Accepted: aliases are cheap and superseded on new commits; optional manual cleanup of old PR aliases.

## Migration Plan

Implement on a branch/PR; the workflow runs on that PR (preview deploy path proves itself pre-merge). Sequence: create the staging Netlify site (unlinked) and DNS record first so secrets exist before the workflow needs them. Rollback: revert the workflow file to the previous single-job version (production deploys on push to `master` resume), remove the `NETLIFY_STAGING_SITE_ID` secret, optionally delete the staging site and DNS record. No data migration; the production site is untouched except that its deploy trigger changes from push to manual dispatch.
