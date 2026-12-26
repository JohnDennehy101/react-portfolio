# John Dennehy — Portfolio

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

## Project Structure

- `src/pages/` — route-level page components
- `src/components/` — shared UI components
- `src/data/` — static content (projects data + typed wrapper)
- `src/scss/` — SCSS stylesheets
- `src/types.ts` — shared TypeScript interfaces
- `public/` — static assets copied to the build output verbatim
- `index.html` — Vite entry HTML (includes the hidden Netlify contact form)
