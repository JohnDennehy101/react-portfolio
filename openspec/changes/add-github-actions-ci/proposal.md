# Proposal

## Why

After the CRA→Vite/React 19/TypeScript migration, quality gates exist only on a developer's machine (`test:ci`, `typecheck`, lint, format, build). Nothing verifies them on pull requests or pushes, so broken code can reach `master` and ship to production via Netlify's auto-deploy. A CI pipeline makes every gate automatic and visible before merge.

## What Changes

- Add a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs on pushes to `master` and on pull requests targeting `master`.
- The pipeline gates: dependency vulnerability audit (fails on high/critical in production dependencies), ESLint, Prettier formatting check, type-check + unit tests (the existing `test:ci`), and production build.
- The pipeline runs on the Node version pinned in the repo (`.nvmrc`) with npm dependency caching.
- Superseded runs on the same PR are cancelled automatically (concurrency group).
- Two new `package.json` scripts (`lint`, `format:check`) so CI steps and local commands are identical.
- Upload the production build as a workflow artifact for debugging. (OpenSpec artifact validation was considered and dropped during implementation — it is not run in the pipeline.)
- Deploy to production from the pipeline itself: on a green run triggered by a push to `master`, the final step publishes the CI-built `build/` directory to Netlify (`netlify-cli deploy --prod`). Pull request runs and failed runs never deploy, so production only receives code that passed every gate. Netlify's auto-publish is disabled as a manual follow-up so it cannot deploy ungated alongside the pipeline.
- **Out of scope**: E2E/Lighthouse/performance testing, multi-Node-version matrix testing, CodeQL/security scanning beyond `npm audit`, Netlify PR deploy previews (lost when auto-publish is disabled; could be recreated as a separate preview-deploy step later), required status checks enforcement (GitHub repo setting — optional defense-in-depth follow-up, not automatable in-repo).
- **Depends on**: the `migrate-cra-to-vite-react-19` change being implemented and archived first — the pipeline runs scripts (`test:ci`, `typecheck`, ESLint flat config, `.nvmrc`) that only exist after that change.

## Capabilities

### New Capabilities
- `ci-pipeline`: Continuous verification behavior — what runs on every push/PR, which conditions fail the run, and what the pipeline produces (status, artifacts).

### Modified Capabilities
- (none expected — the pipeline consumes existing gates; if implementation reveals an existing capability's requirement must change, reopen this section)

## Impact

- **Files**: `.github/workflows/ci.yml` (new), `package.json` (two new scripts), `README.md` (CI section), `AGENTS.md` (commands).
- **Dependencies**: none new in `package.json`; the workflow uses `actions/checkout`, `actions/setup-node`, and `actions/upload-artifact` (GitHub-provided) and npx-fetches `netlify-cli@27` for the deploy step. Requires two GitHub secrets: `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`.
- **Systems**: GitHub Actions (workflow must be enabled by pushing to GitHub); Netlify auto-publish must be disabled manually in site settings so deploys come only from the pipeline.
- **Risk**: audit gate noise (dev-only vulnerabilities) — mitigated by scoping the failing check to production dependencies (`--omit=dev`) at `--audit-level=high`; the full audit output is still printed.
