# Design

## Context

The `migrate-cra-to-vite-react-19` change (implement first) leaves the repo with: `npm run test:ci` = `npm run typecheck && vitest run`, ESLint 9 flat config (`eslint.config.js`), Prettier 3 with `.prettierrc`, `npm run build` = `vite build` outputting to `build/`, `.nvmrc` pinning Node `26`, `engines: node >=22.12`, and OpenSpec under `openspec/`. Netlify currently deploys `master` automatically via `netlify.toml`; this change moves that deploy into the pipeline (D7). The repo is a single npm package (no monorepo yet).

## Goals / Non-Goals

**Goals:**
- One workflow file, readable top-to-bottom, that a developer can reproduce locally command-for-command.
- Every gate that exists locally fails CI the same way.
- Fast runs (dependency caching, cancellation of superseded runs).

**Non-Goals:**
- E2E tests, Lighthouse, bundle-size budgets, multi-Node matrix — revisit when the site has more surface or the monorepo lands.
- CodeQL/secret scanning — more valuable once the Go backend exists.
- Enforcing required status checks — a GitHub repo setting; documented as an optional manual follow-up (defense-in-depth now that deploys are gated in-pipeline, D7).

## Decisions

### D1: Single job, sequential steps
One workflow, one job (`checks`), steps in gate order: checkout → setup Node (from `.nvmrc`, cache `npm` via `setup-node`) → `npm ci` → audit → format check → lint → test (`test:ci`, which includes type-check) → build → artifact upload → deploy (push to `master` only, D7). Failing fast at the first gate keeps logs focused; the whole sequence is under ~2 minutes for a site this size, so splitting into parallel jobs (each paying its own install cost) would add complexity for no felt latency. The workflow declares `permissions: contents: read` (least privilege — it never writes to the repo) and `timeout-minutes: 10` on the job (a hung step cannot burn hours of runner time).
Alternatives: multiple jobs (parallel audit/lint/test) — rejected for now; matrix builds across Node versions — rejected, the project pins one version deliberately.

### D2: Audit policy — prod-scoped hard gate, full log visible
Blocking step: `npm audit --omit=dev --audit-level=high` (production dependencies, high/critical). Preceding non-blocking step: `npm audit --audit-level=moderate || true` so the full picture, including dev-only vulnerabilities, is always in the log without failing runs on noise.
Alternatives: failing on all dependencies at moderate+ — rejected: dev-only moderate vulns in tooling churn constantly and erode trust in a red pipeline; Dependabot alerts already cover the slow lane.

### D3: CI steps call package.json scripts, not raw commands
Add `"lint": "eslint src"` and `"format:check": "prettier --check src"` to `package.json`; the workflow runs `npm run lint`, `npm run format:check`, `npm run test:ci`, `npm run build`. Local and CI can never drift apart, and the README's command list matches both.
Alternatives: inline `npx eslint src ...` in the workflow — rejected: drifts from local invocation.

### D4: Triggers and concurrency
`on: push: branches: [master]` + `pull_request: branches: [master]`, with `concurrency: group: ci-${{ github.ref }}` and `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`. Superseded PR runs cancel, saving minutes on rapid-fire pushes; pushes to `master` are never cancelled mid-run, so an in-flight production deploy (D7) always runs to completion — a second merge cannot kill the first merge's deploy halfway through.

### D5: OpenSpec validation in CI — **dropped during implementation**
Originally: `npx -y @fission-ai/openspec@latest validate` as a blocking step after install. Dropped by decision: OpenSpec validation is not run in the pipeline. (Also noted: bare `openspec validate` exits 1 in non-interactive environments; any future re-add should use `validate --all`.)

### D6: Build artifact upload
`actions/upload-artifact` with `path: build/` on success, retention default. Cheap, and the first debugging move for any "works locally, production says no" report is comparing CI's build output against what actually deployed.

### D7: Production deploy from the pipeline, gated on green gates and `master` only
Added during implementation (replaces the original non-goal "deploying from CI"). After every gate passes, a final step deploys the exact build output CI produced: `npx -y netlify-cli@27 deploy --prod --dir=build --message "deploy ${{ github.sha }}"` (the message tags each Netlify deploy with its commit for traceability), authenticated via `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` GitHub secrets. The step carries `if: github.event_name == 'push' && github.ref == 'refs/heads/master'`, so pull request runs never deploy and a red run never deploys — production only ever receives code that passed every gate on `master`. Netlify's auto-publish must be disabled manually (follow-up task) or it would deploy ungated alongside the pipeline. Deploying the CI-built directory (rather than a Netlify build hook, which would make Netlify rebuild from the repo) means production runs exactly what the gates verified.
Alternatives: Netlify build hook (`curl` POST after gates) — rejected: Netlify rebuilds from the repo, so the deployed artifact is not the one CI verified; required status checks alone — rejected as the sole mechanism: it gates the merge but not the deploy, and Netlify would still auto-deploy anything that reaches `master`.
Trade-off accepted: Netlify PR deploy previews stop working once auto-publish is disabled; recreating them would need a separate preview-deploy step (out of scope for now).

## Risks / Trade-offs

- [Workflow YAML syntax errors only surface on GitHub] → Mitigation: task includes a local YAML parse check (`npx -y yaml-lint .github/workflows/ci.yml`) plus review of the first real run on the PR.
- [`npm audit` transient registry/API failures] → Rare; if it becomes noisy, re-fetching once (`npm audit` retry) or pinning the step `continue-on-error` for network errors only — decide from real data, not pre-emptively.
- [Netlify race: PR merges before CI finishes if status checks aren't required] → Mitigated by D7: deploys now happen only from a green pipeline run on `master`, so ungated code reaching `master` cannot reach production. Required status checks remain an optional defense-in-depth follow-up (repo settings, manual).
- [Deploy step leaks or misses secrets] → `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` live in GitHub secrets, never in the repo; a missing secret fails the deploy step loudly (run red, no deploy) rather than deploying wrong.
- [Netlify auto-publish left enabled] → Would deploy ungated alongside the pipeline, defeating D7. Manual follow-up task: disable auto-publish in Netlify site settings before merging this change.
- [Artifact upload accumulates storage] → Default GitHub retention (90 days) is fine; revisit only if run volume grows.

## Migration Plan

Depends on the migration change being implemented and archived first (its scripts and configs are the pipeline's subject). Implement this change on its own branch/PR; the workflow runs on that very PR, so the pipeline proves itself before merge. Rollback: delete the workflow file (and the two scripts), and re-enable Netlify auto-publish in site settings so `master` deploys again.

## Open Questions

- None blocking. (If the repo lives under a GitHub org with existing reusable workflows, fold these steps in later — irrelevant for a single personal repo today.)
