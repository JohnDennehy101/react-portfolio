# Design

## Context

Current state (verified against the repo):

- Create React App via `react-scripts` 5.0.1; React 17.0.2 with `ReactDOM.render` in `src/index.js`; entry HTML at `public/index.html` using `%PUBLIC_URL%` placeholders.
- React Router v5 (`BrowserRouter`, `Switch`, `Route` with `component`/`exact`, `Redirect`) in `src/index.js`; `ScrollToTop` component restores scroll on navigation.
- 14 components and 4 pages, all JSX-in-`.js`; 15 SCSS files under `src/scss/` with the entry `index.scss` imported from `src/index.js`; `node-sass` 8 for compilation.
- `react-device-detect` 1.17 used in 5 components (`isMobileOnly`, `isTablet`).
- `web-vitals` 1.1.2 in `src/reportWebVitals.js` using `getFID` (removed in v4).
- Tests: CRA Jest runner; `@testing-library/react` 11, `jest-dom` 5, `user-event` 12; `src/App.test.js` imports `./App` which does not exist (broken).
- Deploy target: Netlify static hosting; `public/_redirects` contains `/* /index.html 200`; `public/index.html` contains the hidden Netlify `contact` form (honeypot `bot-field`, fields `name`/`email`/`message`).
- `contactForm.js` posts the client-side form; no `process.env` usage anywhere in `src/` (no env-var migration needed).
- Prettier 2 (`.prettierrc`), ESLint via CRA `react-app` preset.

## Goals / Non-Goals

**Goals:**
- Same developer commands (`npm start`, `npm run build`, `npm test`, `npm run format`) after migration.
- Zero behavioral change to routes, rendering, styles, or Netlify integration.
- Every file with JSX parses under Vite's esbuild pipeline.
- Strict TypeScript across the codebase with a type-check gate.

**Non-Goals:**
- Go backend, monorepo restructuring, workspaces, or pnpm — separate future changes.
- Runtime validation (Zod or similar) — types are compile-time only for now; runtime validation of the JSON data is unnecessary because it is bundled, not fetched.
- Redesigning the SCSS architecture (leave `@import` usage intact even where Dart Sass prints deprecation warnings).
- Visual regression testing or E2E tooling.

## Decisions

### D1: Vite + @vitejs/plugin-react
Use Vite 7.x with `@vitejs/plugin-react` (Babel-based Fast Refresh, keeps JSX semantics closest to CRA).
Alternatives: `@vitejs/plugin-react-swc` (faster, but SWC transforms can differ subtly from Babel; project is small, speed gain irrelevant). Keep `base: '/'` — site deploys at the domain root.

### D2: Entry HTML moves to root, placeholders rewritten
Move `public/index.html` to `/index.html`. Changes within it:
- Remove all `%PUBLIC_URL%` placeholders and CRA template comments: `href="/favicon.ico"`, `href="/manifest.json"`, drop the `apple-touch-icon` link (no `logo192.png` exists — it is already a dead reference today).
- Add `<script type="module" src="/src/index.tsx"></script>` in `<body>`.
- Keep the hidden Netlify `contact` form exactly as-is (it must not move into a React component; Netlify reads it from static HTML at deploy time).
- Keep `<div id="root">` and the `<noscript>` fallback.

### D3: Entry file becomes `src/index.tsx` with `createRoot`
Rename `src/index.js` → `src/index.tsx`. Replace `ReactDOM.render(<App/>, ...)` with `createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)` from `react-dom/client`. New JSX transform — remove `import React from 'react'` where it exists only for JSX. `reportWebVitals()` was initially kept as a no-arg call but later removed entirely (see D8 update).

### D4: Router upgrade to react-router-dom v7 (library mode)
In the entry: replace `Switch` with `Routes`; each `<Route>` uses `element={<HomePage/>}` style and path without `exact` (v6+ semantics: exact by default, ranking handles the rest). `Redirect from='*'` becomes `<Route path='*' element={<Navigate to='/' replace/>}>`. Keep `BrowserRouter`. `react-router-dom` v7 in library mode is installed as the single package (v7 is v6 continued; no framework-mode files, no `future` flags needed from v5 → install latest v7 directly).
Alternatives: v6 (already superseded by v7; no reason to stop short), v7 framework mode (brings a build toolchain — conflicts with Vite decision).

### D5: `node-sass` → `sass`
Install `sass` (Dart Sass, current 1.x). Vite compiles SCSS natively once `sass` is present; no plugin or config needed. Expect deprecation warnings for legacy `@import` in the 15 SCSS files — warnings only; do not refactor to `@use` in this change.

### D6: Rename every JSX-bearing file directly to `.tsx`
Vite/esbuild will not parse JSX in `.js`, and esbuild handles `.tsx` natively (types are stripped at build time, not checked), so files go straight to `.tsx` — avoiding a pointless `.js` → `.jsx` → `.tsx` double rename. Rename all 18 component/page files plus the entry to `.tsx`; rename non-JSX module (`setupTests`) to `.ts`. (`reportWebVitals` was initially renamed to `.ts` but later removed entirely — see D8.) Update every relative import that references these files (extension-less imports keep working). Actual typing happens in task group 6 of the tasks; the renames alone keep the app building.
Alternative considered: rename to `.jsx` first, convert to `.tsx` later — rejected: two mechanical passes over the same 20 files for no benefit.

### D7: Vitest + jsdom replaces CRA Jest
Add `vitest`, `jsdom`, and `@testing-library/react` 16, `@testing-library/jest-dom` 6, `@testing-library/user-event` 14. `vite.config.js` gains a `test` block (`environment: 'jsdom'`, `globals: true`, setup file) and `/// <reference types="vitest/config" />`. `src/setupTests.ts` keeps importing `@testing-library/jest-dom` (v6 works with the same import).
Scripts: `"test": "vitest"`, `"test:ci": "vitest run"`.
Replace `src/App.test.js` (currently broken: imports non-existent `./App`) with `src/app.test.tsx`: render the real `App` wrapped in `MemoryRouter`, assert header/footer content renders. Move the inline `App` component out of the entry into `src/App.tsx` so it is importable by the test without dragging in `createRoot` side effects.
Alternative: keep Jest standalone — rejected: second config system, slower, diverges from Vite pipeline.

### D8: web-vitals — removed entirely (updated post-implementation)
~~Upgrade `web-vitals` to 4.x. In `reportWebVitals.js` replace `getFID` with `getINP`, add `getCLS/getFCP/getLCP/getTTFB/getINP` (drop nothing else). Behavior otherwise unchanged (still no-op with no callback passed).~~

**Update:** During post-migration cleanup, `reportWebVitals()` was found to be dead code — called with no arguments, making it a complete no-op. The function, its module (`src/reportWebVitals.ts`), and the `web-vitals` dependency were all removed. The dynamic import meant web-vitals was never in the production bundle anyway, so bundle size is unaffected.

### D9: react-device-detect v2
Upgrade to 2.x; verify `isMobileOnly` and `isTablet` imports still exist (they do in v2). No API changes expected at the call sites.

### D10: ESLint 9 flat config + Prettier 3
Drop `eslint-config-react-app` (tied to CRA) and `browserslist` config (Vite targets modern browsers by default; remove the `browserslist` key from package.json). Create `eslint.config.js` (flat config): `@eslint/js` recommended, `eslint-plugin-react-hooks` (flat), `eslint-plugin-react-refresh` (standard for Vite React), `typescript-eslint` (recommended + recommendedTypeChecked, using the TS project service for `.ts`/`.tsx` files), plus `eslint-config-prettier` (v9) to disable conflicting stylistic rules. Prettier → 3.x (same `.prettierrc` options remain valid; note `jsxBracketSameLine` was removed in Prettier 3 in favor of `bracketSameLine` — replace that one key, leave the rest). Drop `eslint-plugin-prettier` (run Prettier separately via `npm run format`; avoids double-formatting through ESLint).
Alternative: `vite-plugin-eslint` — unnecessary, ESLint runs via CLI/editor.

### D11: package.json scripts and cleanup
- `start: vite`, `build: vite build`, `preview: vite preview` (new), `test: vitest`, `test:ci: vitest run`, `format` unchanged, `eject` deleted.
- Remove `react-scripts`, `node-sass` from deps; remove `eslintConfig` and `browserslist` keys.
- Type `"module"` NOT added — Vite handles ESM in source without it; `eslint.config.js` and `vite.config.js` use ESM by default under Vite 7 (Node 26 runs them fine).

### D12: TypeScript conversion — strict, incremental within one change
Add `typescript` (5.x), `@types/react`, `@types/react-dom`, `@types/web` as dev deps. Create a strict `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `jsx: 'react-jsx'`, `moduleResolution: 'bundler'`, `resolveJsonModule: true`, `isolatedModules: true`, `noEmit: true`, `types: ['vite/client', 'vitest/globals', '@testing-library/jest-dom']`, with `src` as the only include root). Vite only strips types (esbuild) — type-checking is a separate gate: add `"typecheck": "tsc --noEmit"` and make `test:ci` run `typecheck` first (`"test:ci": "npm run typecheck && vitest run"`), so CI can never pass with type errors.

Typing order (see task group 8): (1) data model — `src/types.ts` with a `Project` interface describing every field the pages actually render from `projectsData.json`, plus a typed `projects` export from a small wrapper module; (2) route params — `useParams<{ id: string }>` in the detail page; (3) component/page props — explicit interfaces, `noImplicitAny` forces them. No runtime validation library (JSON is bundled, not fetched). Small components with no props get no props type — they stay as-is.

Alternatives considered: keeping JS and converting later — rejected: the Go-backend monorepo work benefits from typed boundaries now, and double-migrating the same files wastes a pass; loose mode (`strict: false`) — rejected: a type system that permits implicit any in a codebase this size (18 components) adds ceremony without safety.

### D13: Repo hygiene — netlify.toml, Node pin, manifest fix, dead files
Four small cleanups ride along with the migration because they touch the same files and deploy path:
- **`netlify.toml`** at the repo root with `[build] command = "npm run build"` and `publish = "build"`. Moves deploy config out of the dashboard and into the repo; closes the deploy open question. Netlify reads this file automatically on the next deploy.
- **Node pin**: `.nvmrc` containing `26` (the version in use) and `"engines": { "node": ">=22.12" }` in `package.json` (Vite 7's floor: 20.19/22.12+). Prepares for the monorepo where the backend and frontend will need consistent tool versions.
- **`public/manifest.json` fix**: it is CRA boilerplate — `name: "Create React App Sample"` and icon entries pointing at `logo192.png`/`logo512.png`, which do not exist. Set `name: "John Dennehy | Software Developer"`, `short_name: "John Dennehy"`, delete the two dead icon entries, keep the favicon entry and everything else. Alternative: remove the manifest and its `<link>` tag entirely — rejected: the fixed manifest costs nothing and keeps `add to home screen` metadata coherent.
- **Delete `src/logo.svg`**: unused CRA leftover (nothing imports it).

Alternatives considered: deferring all four to a separate cleanup change — rejected: each touches files this change already edits, and shipping the migration with a broken manifest or dashboard-only deploy config defeats the "deploy works after migration" verification.

## Risks / Trade-offs

- [Dart Sass `@import` deprecation warnings during build] → Accept in this change; refactoring to `@use` is a separate, mechanical follow-up. Do not let it block.
- [Renaming 20+ files risks missed references] → Verification step: `grep -rn "App.test\|from '\./index'" plus `npm run build` and `npm test` from a clean `node_modules` must pass; task list includes a dedicated verification task.
- [Router v5→v7 changes route matching semantics (trailing slashes, nested ranking)] → Spec scenarios in `site-routing` enumerate all four routes plus catch-all; verify each manually after migration.
- [Netlify build must keep working: `publish = "build"` in netlify.toml or dashboard] → Vite output dir is `dist` by default. Decision: set `build.outDir: 'build'` in `vite.config.js` OR change the Netlify publish directory. Preferred: set `vite.config.js` `build.outDir: 'dist'` (Vite-idiomatic) and update the Netlify publish setting — but since the publish dir lives in the Netlify dashboard, the safe default is **keep `outDir: 'build'`** so no hosting change is required. Chosen: `build.outDir: 'build'`.
- [Prettier 3 changed defaults (e.g. `trailingComma: 'all'`)] → `.prettierrc` already sets `trailingComma: 'none'` and other options explicitly, so formats stay stable; a re-format diff may still appear — acceptable, run `npm run format` once as a task.
- [TS strict mode surfaces hidden bugs (null/undefined access, missing fields in `projectsData.json`)] → Intended: fix the code, not the config. If a `Project` field is genuinely optional in the data, type it as optional and handle the `undefined` case at the render site. Do not loosen `strict` or add `any` to make errors disappear.
- [`noUncheckedIndexedAccess` makes the projects lookup return `Project | undefined`] → This is the point: the detail page must handle the not-found case, which the `site-routing` spec already requires (unknown id renders fallback content rather than crashing).
- [Type-checked ESLint rules can be noisy on freshly converted code] → Start from `recommendedTypeChecked` but drop rules that require rewrites unrelated to the migration (e.g. `no-floating-promises` false positives on un-awaited vitals) via targeted disables with a comment — never blanket `eslint-disable` lines.

## Migration Plan

Single branch, single PR — the site is small and CRA/Vite cannot coexist meaningfully. Order: renames + entry changes first (compiles under Vite), then dependencies, then router, then tests, then TypeScript typing, then lint/format, then full verification. Rollback: the branch is revertible; production keeps serving the old build until the new one is deployed and smoke-checked.

## Open Questions

- None. (Deploy config is now in-repo via `netlify.toml` — D13; Netlify picks it up on the next deploy.)
