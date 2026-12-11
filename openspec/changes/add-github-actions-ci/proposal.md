# Proposal

## Why

After the CRA→Vite/React 19/TypeScript migration, quality gates exist only on a developer's machine (`test:ci`, `typecheck`, lint, format, build). Nothing verifies them on pull requests or pushes, so broken code can reach `master` and ship to production via Netlify's auto-deploy. A CI pipeline makes every gate automatic and visible before merge.

## What Changes

- Add a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs on pushes to `master` and on pull requests targeting `master`.
- The pipeline gates: dependency vulnerability audit (fails on high/critical in production dependencies), ESLint, Prettier formatting check, type-check + unit tests (the existing `test:ci`), and production build.
- The pipeline runs on the Node version pinned in the repo (`.nvmrc`) with npm dependency caching.
- Superseded runs on the same PR are cancelled automatically (concurrency group).
- Two new `package.json` scripts (`lint`, `format:check`) so CI steps and local commands are identical.
- The workflow validates OpenSpec artifacts (`openspec validate`) as a blocking gate — spec drift fails the run. Upload the production build as a workflow artifact for debugging.
- **Out of scope**: deploying from CI (Netlify keeps deploying from `master`), E2E/Lighthouse/performance testing, multi-Node-version matrix testing, CodeQL/security scanning beyond `npm audit`, required status checks enforcement (GitHub repo setting — documented as follow-up, not automatable in-repo).
- **Depends on**: the `migrate-cra-to-vite-react-19` change being implemented and archived first — the pipeline runs scripts (`test:ci`, `typecheck`, ESLint flat config, `.nvmrc`) that only exist after that change.

## Capabilities

### New Capabilities
- `ci-pipeline`: Continuous verification behavior — what runs on every push/PR, which conditions fail the run, and what the pipeline produces (status, artifacts).

### Modified Capabilities
- (none expected — the pipeline consumes existing gates; if implementation reveals an existing capability's requirement must change, reopen this section)

## Impact

- **Files**: `.github/workflows/ci.yml` (new), `package.json` (two new scripts), `README.md` (CI section), `AGENTS.md` (commands).
- **Dependencies**: none new; the workflow uses `actions/checkout` and `actions/setup-node` (GitHub-provided) and runs `npx @fission-ai/openspec` via npx for the validation step.
- **Systems**: GitHub Actions (workflow must be enabled by pushing to GitHub); Netlify deploys remain unaffected but now receive a pre-verified `master`.
- **Risk**: audit gate noise (dev-only vulnerabilities) — mitigated by scoping the failing check to production dependencies (`--omit=dev`) at `--audit-level=high`; the full audit output is still printed.
