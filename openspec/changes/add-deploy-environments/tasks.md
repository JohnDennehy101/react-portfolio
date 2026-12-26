# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers). **Path note**: the in-flight `add-go-backend-api` change may restructure the repo into `frontend/` + `backend/` before this change is applied — if it lands first, prefix frontend paths (`build/` → `frontend/build/`, `e2e/` → `frontend/e2e/`, script working directories) at apply time; the job structure is unaffected (D2).

## 1. Playwright smoke suite (D5)

- [x] 1.1 Add `@playwright/test` as a devDependency and `"test:e2e": "playwright test"` to `package.json` scripts. Verify: `npm run test:e2e -- --version` exits 0 (Playwright CLI responds through the script).
- [x] 1.2 Create `playwright.config.ts`: `baseURL` from `PLAYWRIGHT_BASE_URL` env (default `http://localhost:4173`), a `webServer` running `npm run preview` used only when no `PLAYWRIGHT_BASE_URL` override is set, chromium project only, `trace: 'retain-on-failure'`. Verify: `npx playwright test --list` exits 0 and lists the suite (config parses, no tests required to exist yet — create a placeholder spec if needed, replaced in 1.3).
- [x] 1.3 Write the smoke suite in `e2e/`: home page renders its primary content; site navigation reaches `/portfolio`, a project detail page, and `/contact`; a project detail page renders project content. Do NOT submit the contact form (it sends a real email); assert page render only. Verify: `npx playwright install chromium`, then `npm run build` and `npm run test:e2e` (default base URL, local preview server) — all tests pass.
- [x] 1.4 Add Playwright outputs to `.gitignore` (`test-results/`, `playwright-report/`). Verify: after a local `npm run test:e2e` run, `git status` shows no Playwright artifacts.

## 2. Workflow restructure (D2, D3, D4, D6)

- [x] 2.1 Remove the inline "Deploy to Netlify (production)" step from the `checks` job in `.github/workflows/ci.yml`; keep all gates and the artifact upload unchanged. Verify: YAML parses (`npx -y yaml-lint .github/workflows/ci.yml`) and the `checks` job contains no deploy step.
- [x] 2.2 Add the `workflow_dispatch` trigger with a required `choice` input `target` (options: `staging`, `production`), and add `deployments: write` to the workflow `permissions` (D3, D6). Verify: YAML parses; the input and permission are present.
- [x] 2.3 Add the `deploy-preview` job (D2, D4): `if` restricted to `github.event_name == 'pull_request'`; `needs: checks`; steps — checkout, setup-node (`.nvmrc`, cache npm), `actions/download-artifact@v7` (name `build`), `npx -y netlify-cli@27 deploy --dir=build --no-build --alias=pr-${{ github.event.pull_request.number }} --message "preview PR #${{ github.event.pull_request.number }} ${{ github.sha }}"` with `NETLIFY_AUTH_TOKEN` / `NETLIFY_STAGING_SITE_ID` env, then an `actions/github-script@v7` step creating a GitHub Deployment (environment `preview`, transient) with the deploy URL as `environment_url`. Verify: YAML parses; the job's `if` excludes push and workflow_dispatch events; every action is pinned to a major version (re-check newest majors on each action's releases page at implementation time).
- [x] 2.4 Add the `deploy-staging` job (D2, D5): `if` = push to `master` OR (`workflow_dispatch` with `target == 'staging'`); `needs: checks`; `timeout-minutes: 15`; steps — checkout, setup-node, download `build` artifact, `npm ci`, deploy `npx -y netlify-cli@27 deploy --prod --dir=build --no-build --message "staging deploy ${{ github.sha }}"` against the staging site, GitHub Deployment (environment `staging`, URL `staging.johndennehy.ie` — or the site's `*.netlify.app` URL until the custom domain is verified), Playwright browser install `npx playwright install --with-deps chromium` with an `actions/cache@v6` step caching `~/.cache/ms-playwright` keyed on the lockfile hash (pinned at v6 during apply: `actions/cache` has no v7 — its majors are v4/v5/v6; verified against the releases page after the first CI run rejected v7)., then `npm run test:e2e` with `PLAYWRIGHT_BASE_URL` set to the staging URL. Verify: YAML parses; the `if` condition covers exactly the two trigger cases; the e2e step runs after the deploy step.
- [x] 2.5 Add the `deploy-production` job (D2, D5): same shape as `deploy-staging` but `if` = `workflow_dispatch` with `target == 'production'` only, deploying against the production site (`NETLIFY_SITE_ID`) with GitHub Deployment environment `production` and `PLAYWRIGHT_BASE_URL=https://johndennehy.ie`. Verify: YAML parses; the `if` condition excludes push and pull_request events (production is unreachable from any automatic trigger).
- [x] 2.6 Confirm the whole workflow parses and every `uses:` is pinned to a major version with no floating refs. Verify: `npx -y yaml-lint .github/workflows/ci.yml` exits 0 and a grep for `uses:` shows only `@vN` pins.

## 3. Documentation (D7)

- [x] 3.1 Add a workflow status badge and an "Environments" section to `README.md`: the three environments (preview / staging / production) with their URLs, what triggers each, and how to run a production deploy (Actions → CI → Run workflow → target `production`), plus the rollback note (re-dispatch a known-good SHA). Verify: README section matches the actual workflow triggers and job conditions.
- [x] 3.2 Update `AGENTS.md` Commands section with `npm run test:e2e`. Verify: every script named in AGENTS.md exists in `package.json`.

## 4. Verification (deploy-environments, e2e-testing specs)

- [ ] 4.1 Push the branch and open a PR targeting `master`. Verify: the `checks` job passes, `deploy-preview` runs and its log shows a preview URL, and a GitHub Deployment (environment `preview`) appears on the PR's head commit; `deploy-staging` and `deploy-production` are skipped.
- [ ] 4.2 Verify the e2e gate is genuinely exit-code-sensitive: introduce a deliberate breakage (e.g. assert on non-existent text) and confirm `npm run test:e2e` exits non-zero locally; revert. Verify: the command fails on the broken state and passes after revert.
- [ ] 4.3 After the PR merges, confirm the push-to-`master` run: `deploy-staging` deploys and the e2e step runs against the staging URL and passes; `deploy-production` is skipped and `johndennehy.ie` is unchanged. Verify: staging URL serves the new build, the run is green, and a GitHub Deployment (environment `staging`) exists on the merge commit.
- [ ] 4.4 Manually dispatch the workflow with `target: staging`. Verify: the run deploys to staging only; no production deploy occurs.
- [ ] 4.5 Manually dispatch the workflow with `target: production`. Verify: the run deploys to production, the e2e step runs against `johndennehy.ie` and passes, and a GitHub Deployment (environment `production`) exists on the dispatched commit.
- [ ] 4.6 Push an additional commit to an open PR while its run is in progress. Verify: the first run is cancelled (concurrency still works) and the new commit's run completes with a fresh preview deploy.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `deploy-environments` and `e2e-testing` specs land in `openspec/specs/` and the `ci-pipeline` delta is applied.
- On Netlify (manual, before the first staging deploy): create the staging site **without linking the GitHub repo** (so auto-publish cannot exist on it), note its site ID, and add the custom domain `staging.johndennehy.ie`.
- On the DNS provider for `johndennehy.ie` (manual): add a CNAME record `staging` → the staging site's `*.netlify.app` domain. Until it propagates, use the `*.netlify.app` URL as the staging URL in the workflow's e2e step and Deployment records.
- On GitHub (manual, repo settings → secrets): add `NETLIFY_STAGING_SITE_ID` (the existing `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` are reused; `NETLIFY_SITE_ID` remains the production site).
- On Netlify (manual, production site settings): confirm auto-publish is still disabled (follow-up from the archived CI change) — production must be reachable only via the manual dispatch path.
