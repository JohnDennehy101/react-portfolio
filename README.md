# John Dennehy — Portfolio

![CI](https://github.com/JohnDennehy101/react-portfolio/actions/workflows/ci.yml/badge.svg)

Personal portfolio site. Built with React 19, TypeScript (strict), Vite 7, and SCSS.

## Requirements

- Node.js >= 22.12 (see `.nvmrc` for the pinned version)

## Available Scripts

### `npm start`

Runs the app in development mode with HMR via Vite.
Open the printed localhost URL (default: http://localhost:5173) to view it in the browser.

### `npm run build`

Builds the app for production to the `build` folder.
The build is minified and filenames include content hashes.
Deploy config lives in `netlify.toml` (publish directory: `build`).

### `npm run preview`

Serves the production build locally for verification.

### `npm test`

Launches the Vitest test runner in interactive watch mode.

### `npm run test:ci`

Runs the type-check (`tsc --noEmit`) followed by the test suite once.
Used in CI — fails if either type errors or test failures are present.

### `npm run test:e2e`

Runs the Playwright smoke suite (`e2e/`) in Chromium against a live site. Defaults to `http://localhost:4173` (serving the production build via `npm run preview`); set `PLAYWRIGHT_BASE_URL` to target a deployed environment. Used in CI after staging and production deploys. First run requires `npx playwright install chromium`.

### `npm run typecheck`

Runs the TypeScript compiler in strict mode with no emit.

### `npm run format`

Formats all `.ts`, `.tsx`, and `.scss` files under `src/` with Prettier.

### `npm run format:check`

Checks formatting without writing changes. Fails if any file under `src/` would be reformatted. Used in CI.

### `npm run lint`

Runs ESLint over `src/`. Fails on any lint error. Used in CI.

## CI

A GitHub Actions pipeline (`.github/workflows/ci.yml`) runs on every pull request targeting `master`, every push to `master`, and on manual dispatch, using the Node version pinned in `.nvmrc` with npm dependency caching. A run superseded by a newer commit on the same pull request is cancelled automatically; pushes to `master` are never cancelled mid-run.

The pipeline runs these checks in order, failing at the first failure:

1. **Dependency audit** — a full `npm audit` is always logged for visibility (non-blocking), then a blocking audit that fails on high/critical vulnerabilities in production dependencies (`--omit=dev --audit-level=high`).
2. **Formatting** — `npm run format:check`.
3. **Lint** — `npm run lint`.
4. **Type-check + tests** — `npm run test:ci`.
5. **Build** — `npm run build`.

On success, the production build in `build/` is uploaded as a downloadable workflow artifact named `build`.

**Deployment:** deploys are environment-separated — see [Environments](#environments) below. Every deploy publishes the exact `build` artifact the checks job verified, via the shared composite action (`.github/actions/deploy`). Netlify's auto-publish is disabled on both sites — the pipeline is the only deploy path. Deploys authenticate via the `NETLIFY_AUTH_TOKEN` secret plus per-site IDs (`NETLIFY_SITE_ID` for production, `NETLIFY_STAGING_SITE_ID` for staging and previews).

## Environments

The pipeline deploys to three environments. Every deploy is recorded as a GitHub Deployment on the deployed commit, with the live URL attached.

| Environment | URL | Triggered by |
| --- | --- | --- |
| Preview | Per-PR URL on the staging site (`pr-<number>--<site>.netlify.app`), shown in the run log and on the PR's Deployment | Every green pull request run; superseded automatically by new commits |
| Staging | `staging.johndennehy.ie` (the staging site's `*.netlify.app` URL until the custom domain DNS is configured) | Every green push to `master` (i.e. every merge), or a manual dispatch with target `staging` |
| Production | `johndennehy.ie` | Manual dispatch with target `production` only — pushes and pull requests can never deploy to production |

After each staging and production deploy, the Playwright smoke suite runs against the live URL and fails the run if the deployed site is broken. Preview deploys do not run the smoke suite.

**Deploying to production:** Actions → **CI** → **Run workflow** → select target `production` → **Run workflow**.

**Rollback:** dispatch the workflow again on a ref pointing at a known-good commit (for example a tag created at that commit), targeting `production`. The pipeline rebuilds, redeploys, and smoke-tests that ref.

## Project Structure

- `src/pages/` — route-level page components
- `src/components/` — shared UI components
- `src/data/` — static content (projects data + typed wrapper)
- `src/scss/` — SCSS stylesheets
- `src/types.ts` — shared TypeScript interfaces
- `public/` — static assets copied to the build output verbatim
- `index.html` — Vite entry HTML (includes the hidden Netlify contact form)
