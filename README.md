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

### `npm run typecheck`

Runs the TypeScript compiler in strict mode with no emit.

### `npm run format`

Formats all `.ts`, `.tsx`, and `.scss` files under `src/` with Prettier.

### `npm run format:check`

Checks formatting without writing changes. Fails if any file under `src/` would be reformatted. Used in CI.

### `npm run lint`

Runs ESLint over `src/`. Fails on any lint error. Used in CI.

## CI

A GitHub Actions pipeline (`.github/workflows/ci.yml`) runs on every pull request targeting `master` and every push to `master`, using the Node version pinned in `.nvmrc` with npm dependency caching. A run superseded by a newer commit on the same branch is cancelled automatically.

The pipeline runs these checks in order, failing at the first failure:

1. **Dependency audit** — a full `npm audit` is always logged for visibility (non-blocking), then a blocking audit that fails on high/critical vulnerabilities in production dependencies (`--omit=dev --audit-level=high`).
2. **Formatting** — `npm run format:check`.
3. **Lint** — `npm run lint`.
4. **Type-check + tests** — `npm run test:ci`.
5. **Build** — `npm run build`.

On success, the production build in `build/` is uploaded as a downloadable workflow artifact named `build`.

**Deployment:** on a green run triggered by a push to `master` (i.e. a merge), the pipeline's final step deploys that exact build output to Netlify (`netlify-cli deploy --prod`). Pull request runs and failed runs never deploy, so production only receives code that passed every gate. Netlify's auto-publish is disabled — the pipeline is the only deploy path. Deploys authenticate via the `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` GitHub secrets.

## Project Structure

- `src/pages/` — route-level page components
- `src/components/` — shared UI components
- `src/data/` — static content (projects data + typed wrapper)
- `src/scss/` — SCSS stylesheets
- `src/types.ts` — shared TypeScript interfaces
- `public/` — static assets copied to the build output verbatim
- `index.html` — Vite entry HTML (includes the hidden Netlify contact form)
