# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers). This change assumes the `migrate-cra-to-vite-react-19` change is already implemented and archived (its scripts and config are this pipeline's subject).

## 1. Local scripts the pipeline will call (D3)

- [x] 1.1 Add `"lint": "eslint src"` to `package.json` scripts. Verify: `npm run lint` exits 0 on the current codebase.
- [x] 1.2 Add `"format:check": "prettier --check src"` to `package.json` scripts. Verify: `npm run format:check` exits 0 (run `npm run format` first if it doesn't — check only passes when formatting is clean).
- [x] 1.3 Confirm the post-migration gates this pipeline consumes all pass locally: `npm run test:ci` (type-check + tests) and `npm run build`. Verify: both exit 0.

## 2. Workflow file (D1, D2, D4, D6)

- [x] 2.1 Create `.github/workflows/ci.yml`: name `CI`; `on: push` (branches: `master`) and `pull_request` (branches: `master`); `concurrency` group `ci-${{ github.ref }}` with `cancel-in-progress` scoped to pull_request runs (pushes to `master` are never cancelled mid-deploy, D4); `permissions: contents: read`; job `timeout-minutes: 10`. Verify: YAML parses (`npx -y yaml-lint .github/workflows/ci.yml`).
- [x] 2.2 Add the `checks` job to the workflow with steps in gate order: `actions/checkout@v7`, `actions/setup-node@v7` (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`. Verify: the workflow file contains each action pinned to a major version, no floating `@main` refs, and each major is the newest on the action's releases page at implementation time (`v7` for checkout and setup-node as of this writing — re-check before writing the file, majors move).
- [x] 2.3 Add the audit steps (D2): first a full `npm audit --audit-level=moderate` marked `continue-on-error: true` (log visibility), then the blocking gate `npm audit --omit=dev --audit-level=high`. Verify: both steps present in order; only the second can fail the run.
- [ ] ~~2.4 Add the spec-validation step~~ **Dropped (decision):** OpenSpec validation is not run in the pipeline. Note for any future re-add: bare `openspec validate` exits 1 in non-interactive environments (CI); use `validate --all` instead.
- [x] 2.5 Add the gate steps calling the scripts: `npm run format:check`, `npm run lint`, `npm run test:ci`, `npm run build` (blocking, in that order). Verify: workflow uses `npm run <script>` invocations only — no raw `npx eslint`/`npx vitest` commands that could drift from local.
- [x] 2.6 Add the artifact upload step: `actions/upload-artifact@v7` with `name: build` and `path: build/` (v7 defaults remain compatible with plain zip uploads; do not set the `archive` parameter). Verify: step present, runs after (not before) the build step, and uses the newest major from the action's releases page.
- [x] 2.7 Add the deploy step (D7): `npx -y netlify-cli@27 deploy --prod --dir=build --message "deploy ${{ github.sha }}"` with `if: github.event_name == 'push' && github.ref == 'refs/heads/master'` and env `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` from GitHub secrets, placed after the artifact upload. Verify: step present, condition restricts it to pushes on `master` (PR runs never deploy), and it deploys the CI-built `build/` directory.

## 3. Documentation

- [x] 3.1 Add a "CI" section to `README.md` describing what the pipeline checks (audit, lint, format, type-check + tests, build) and that it runs on PRs and pushes to `master`. Verify: README section exists and matches the actual workflow steps.
- [x] 3.2 Update `AGENTS.md` Commands section with `npm run lint` and `npm run format:check`. Verify: every script named in AGENTS.md exists in `package.json`.

## 4. Verification (ci-pipeline spec)

- [x] 4.1 Push the branch and open a PR targeting `master`; observe the run. Verify: the run executes all steps in order and passes; its status shows on the PR.
- [x] 4.2 Verify failure propagation locally by simulation (cannot break the real PR): in the workflow's step commands, confirm each blocking step has no `continue-on-error`; run each gate command locally against a deliberately broken state (e.g. unformatted file, lint error, failing test — one at a time) and confirm each command exits non-zero. Verify: every gate command is genuinely exit-code-sensitive.
- [x] 4.3 Push an additional commit to the PR while the first run is in progress. Verify: the first run is cancelled (concurrency works) and the new commit's run completes.
- [x] 4.4 After the PR merges, confirm a run triggers on the push to `master`, confirm the run page lists the `build` artifact, and confirm the deploy step runs and the site updates. Verify: artifact downloadable from the completed run and the production deploy visible in the run log / Netlify deploys list.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `ci-pipeline` spec lands in `openspec/specs/`.
- On Netlify (manual, site settings): disable auto-publish / automatic deploys for `master`, so the pipeline's deploy step (D7) is the only path to production. Do this before or immediately after merging this change — while auto-publish is enabled, Netlify deploys ungated alongside the pipeline.
- On GitHub (manual, repo settings → secrets): add `NETLIFY_AUTH_TOKEN` (Netlify user settings → applications → personal access token) and `NETLIFY_SITE_ID` (Netlify site settings → general → site ID) as repository secrets, or the deploy step will fail.
- On GitHub (manual, repo settings, optional): add the `checks` job to branch protection / required status checks on `master` as defense-in-depth. Deploys are already gated in-pipeline (D7), so this is no longer required to close the "Netlify race" risk.
