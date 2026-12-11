# Proposal

## Why

The project runs Create React App (react-scripts 5) with React 17, both end-of-life: CRA is deprecated, React 17 no longer receives updates, and `node-sass` is abandoned and breaks on modern Node versions. The planned evolution into a full-stack monorepo needs a fast, maintained build tool (Vite) and a current React version as its foundation. Migrating now removes the deprecated tooling before new work builds on top of it.

## What Changes

- **BREAKING** (internal): Replace react-scripts with Vite as the dev server and build tool. Entry HTML moves from `public/index.html` to the project root; `%PUBLIC_URL%` placeholders become root-relative or Vite `base`-relative references.
- Upgrade React and React DOM from 17.0.2 to 19.x, switching from `ReactDOM.render` to `createRoot` from `react-dom/client`.
- Upgrade react-router-dom from v5 to v7: `Switch` → `Routes`, `Route` `component`/`exact` props → `element`, `Redirect` → `Navigate`. All public routes and their behaviors are preserved exactly.
- Replace `node-sass` with the `sass` (Dart Sass) package; all existing SCSS files and `@import` usage keep working.
- Replace the CRA Jest test runner with Vitest + jsdom; upgrade `@testing-library/react` to 16.x, `@testing-library/jest-dom` to 6.x, `@testing-library/user-event` to 14.x.
- Upgrade `web-vitals` to 4.x, replacing the removed `getFID` metric with `getINP`.
- Upgrade `react-device-detect` to 2.x (import surface `isMobileOnly`, `isTablet` unchanged).
- Upgrade dev tooling: Prettier 2 → 3, ESLint config moves from the CRA `react-app` preset to ESLint 9 flat config compatible with Vite.
- Repo hygiene as part of the migration: fix `public/manifest.json` (CRA branding and dead icon references to non-existent `logo192.png`/`logo512.png`), delete the unused `src/logo.svg` CRA leftover, add `netlify.toml` codifying the build command and publish directory (currently only in the Netlify dashboard), pin the Node version (`.nvmrc` + `engines`), and update the README's CRA-era command documentation.
- Convert the codebase to TypeScript: rename all JSX-bearing files to `.tsx` (and non-JSX modules to `.ts`), add a strict `tsconfig.json`, type all component props, page props, route params, and the projects data model, and add a `typecheck` gate (`tsc --noEmit`) to the command suite. ESLint config gains `typescript-eslint`.
- Fix the broken default `App.test.js` (imports `./App`, which does not exist) by replacing it with a smoke test that renders the real app entry.
- **Out of scope**: no Go backend, no monorepo restructuring, no UI/design changes, no route changes, no Netlify form-behavior changes, no runtime validation library (types are compile-time only).

## Capabilities

### New Capabilities
- `build-system`: Development and production build behavior under Vite — dev server with HMR, production build output, SPA fallback for client-side routing, and public-asset handling.
- `site-routing`: The public URL contract of the site — the set of routes, the catch-all redirect, and scroll restoration behavior that must survive the router major-version upgrade unchanged.
- `testing`: Automated test behavior — the test runner, DOM environment, matching library versions, and the guaranteed-runnable smoke test.
- `type-safety`: Compile-time type checking — strict TypeScript configuration, typed component/data boundaries, and a type-check gate that blocks broken builds.

### Modified Capabilities

(none — no existing specs)

## Impact

- **Dependencies**: `react-scripts`, `node-sass` removed; `react`, `react-dom`, `react-router-dom`, `web-vitals`, `react-device-detect`, all `@testing-library/*`, `prettier`, `eslint-config-prettier`, `eslint-plugin-prettier` upgraded; `vite`, `@vitejs/plugin-react`, `vitest`, `jsdom`, `typescript`, `@types/react`, `@types/react-dom`, `typescript-eslint` added.
- **Files**: `package.json` (scripts, deps, browserslist removal, `engines`), `public/index.html` → root `index.html`, `src/index.js` → `src/index.tsx` (createRoot), all JSX-bearing `.js` files renamed to `.tsx` (non-JSX modules to `.ts`), `vite.config.js`, `tsconfig.json`, `netlify.toml`, `.nvmrc` created, `public/manifest.json` fixed, `src/logo.svg` deleted, `src/App.test.js` replaced, `README.md` updated, ESLint flat config created.
- **CI/deploy**: Netlify builds run `npm run build`; `public/_redirects` (SPA fallback) and the hidden Netlify contact form in `index.html` must keep working.
- **Risk**: SCSS `@import` deprecation warnings under Dart Sass (non-blocking, warnings only); JSX-in-`.js` renames touch every component file but are mechanical.
