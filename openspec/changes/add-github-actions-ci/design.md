# Design

## Context

The `migrate-cra-to-vite-react-19` change (implement first) leaves the repo with: `npm run test:ci` = `npm run typecheck && vitest run`, ESLint 9 flat config (`eslint.config.js`), Prettier 3 with `.prettierrc`, `npm run build` = `vite build` outputting to `build/`, `.nvmrc` pinning Node `26`, `engines: node >=22.12`, and OpenSpec under `openspec/`. Netlify deploys `master` automatically via `netlify.toml`. The repo is a single npm package (no monorepo yet).

## Goals / Non-Goals

**Goals:**
- One workflow file, readable top-to-bottom, that a developer can reproduce locally command-for-command.
- Every gate that exists locally fails CI the same way.
- Fast runs (dependency caching, cancellation of superseded runs).

**Non-Goals:**
- Deploying from CI — Netlify keeps that job (build + publish config already in `netlify.toml`).
- E2E tests, Lighthouse, bundle-size budgets, multi-Node matrix — revisit when the site has more surface or the monorepo lands.
- CodeQL/secret scanning — more valuable once the Go backend exists.
- Enforcing required status checks — a GitHub repo setting; documented as a manual follow-up step.

## Decisions

### D1: Single job, sequential steps
One workflow, one job (`checks`), steps in gate order: checkout → setup Node (from `.nvmrc`, cache `npm` via `setup-node`) → `npm ci` → audit → openspec validate → format check → lint → test (`test:ci`, which includes type-check) → build → artifact upload. Failing fast at the first gate keeps logs focused; the whole sequence is under ~2 minutes for a site this size, so splitting into parallel jobs (each paying its own install cost) would add complexity for no felt latency.
Alternatives: multiple jobs (parallel audit/lint/test) — rejected for now; matrix builds across Node versions — rejected, the project pins one version deliberately.

### D2: Audit policy — prod-scoped hard gate, full log visible
Blocking step: `npm audit --omit=dev --audit-level=high` (production dependencies, high/critical). Preceding non-blocking step: `npm audit --audit-level=moderate || true` so the full picture, including dev-only vulnerabilities, is always in the log without failing runs on noise.
Alternatives: failing on all dependencies at moderate+ — rejected: dev-only moderate vulns in tooling churn constantly and erode trust in a red pipeline; Dependabot alerts already cover the slow lane.

### D3: CI steps call package.json scripts, not raw commands
Add `"lint": "eslint src"` and `"format:check": "prettier --check src"` to `package.json`; the workflow runs `npm run lint`, `npm run format:check`, `npm run test:ci`, `npm run build`. Local and CI can never drift apart, and the README's command list matches both.
Alternatives: inline `npx eslint src ...` in the workflow — rejected: drifts from local invocation.

### D4: Triggers and concurrency
`on: push: branches: [master]` + `pull_request: branches: [master]`, with `concurrency: group: ci-${{ github.ref }}`, `cancel-in-progress: true` on the pull_request path. Superseded commit runs cancel, saving minutes on rapid-fire pushes.

### D5: OpenSpec validation in CI
`npx -y @fission-ai/openspec@latest validate` as a blocking step after install. The CLI is npx-fetched (about a second; not added as a dev dependency since it's the agents' tool, not the app's). Catches malformed deltas and invalid deltas in PRs before archive time, when fixes are cheap.

### D6: Build artifact upload
`actions/upload-artifact` with `path: build/` on success, retention default. Cheap, and the first debugging move for any "works locally, Netlify says no" report is comparing CI's build output against Netlify's.

## Risks / Trade-offs

- [Workflow YAML syntax errors only surface on GitHub] → Mitigation: task includes a local YAML parse check (`npx -y yaml-lint .github/workflows/ci.yml`) plus review of the first real run on the PR.
- [`npm audit` transient registry/API failures] → Rare; if it becomes noisy, re-fetching once (`npm audit` retry) or pinning the step `continue-on-error` for network errors only — decide from real data, not pre-emptively.
- [Netlify race: PR merges before CI finishes if status checks aren't required] → Mitigation: follow-up task to enable required status checks on GitHub (repo settings, manual). This is the one piece of the guarantee CI cannot enforce from inside the repo.
- [Artifact upload accumulates storage] → Default GitHub retention (90 days) is fine; revisit only if run volume grows.

## Migration Plan

Depends on the migration change being implemented and archived first (its scripts and configs are the pipeline's subject). Implement this change on its own branch/PR; the workflow runs on that very PR, so the pipeline proves itself before merge. Rollback: delete the workflow file (and the two scripts).

## Open Questions

- None blocking. (If the repo lives under a GitHub org with existing reusable workflows, fold these steps in later — irrelevant for a single personal repo today.)
