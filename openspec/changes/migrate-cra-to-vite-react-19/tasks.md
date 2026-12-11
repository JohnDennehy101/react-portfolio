# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers) for the rationale behind each step.

## 1. File renames and entry restructure (D3, D6)

- [ ] 1.1 Rename `src/index.js` to `src/index.tsx`. Replace `ReactDOM.render(<App/>, document.getElementById('root'))` with `createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)` using imports from `react-dom/client`. Keep the `reportWebVitals()` call. Verify: file contains no `ReactDOM.render` reference.
- [ ] 1.2 Extract the inline `App` component from `src/index.tsx` into a new `src/App.tsx` (Router, Header, main-content div, ScrollToTop, routes, Footer, container div — unchanged structure). `src/index.tsx` keeps only: `App` import, `createRoot` render, SCSS import, vitals call. Verify: `src/App.tsx` exports `App`; `src/index.tsx` is under 20 lines.
- [ ] 1.3 Rename every JSX-bearing `.js` file under `src/components/` and `src/pages/` to `.tsx` (all 14 components, 4 pages). Rename non-JSX modules `src/reportWebVitals.js` and `src/setupTests.js` to `.ts`. Verify: `find src -name '*.js'` returns nothing.
- [ ] 1.4 Update all relative imports that reference renamed files (extension-less imports keep working; check for any imports that include `.js` explicitly). Verify: `grep -rn "\.js'" src` returns no references to renamed files.
- [ ] 1.5 Delete the unused CRA leftover `src/logo.svg` (D13 — nothing imports it). Verify: `grep -rn "logo.svg" src index.html` returns nothing.

## 2. Router upgrade to v7 (D4)

- [ ] 2.1 In `src/App.tsx`, replace `Switch` with `Routes`; convert each `<Route>` to `element` prop form without `exact`: `/` → `HomePage`, `/portfolio` → `PortfolioPage`, `/portfolio/:id` → `PortfolioProjectDetailPage`, `/contact` → `ContactPage`. Verify: no `component=` or `exact` props remain in `src/App.tsx`.
- [ ] 2.2 Replace `<Redirect from='*' to='/' />` with `<Route path='*' element={<Navigate to='/' replace />} />`. Keep `BrowserRouter` as the outer Router. Verify: grep shows no `Switch` or `Redirect` anywhere in `src/`.
- [ ] 2.3 Confirm `src/components/scrollToTop.tsx` still works with v7: if it imports `withRouter`, that HOC is gone in v7 — rewrite it as a plain component using `useLocation`. Verify: component contains no `withRouter` and compiles.

## 3. HTML entry and public assets (D2)

- [ ] 3.1 Move `public/index.html` to root `index.html`. Remove all `%PUBLIC_URL%` placeholders (`href="/favicon.ico"`, `href="/manifest.json"`), delete the `apple-touch-icon` link (dead reference — `logo192.png` does not exist), and delete all CRA template comments. Verify: root `index.html` contains no `%` placeholders.
- [ ] 3.2 Add `<script type="module" src="/src/index.tsx"></script>` to the `<body>` of root `index.html`. Keep the hidden Netlify `contact` form, `<div id="root">`, and `<noscript>` unchanged. Verify: the hidden form's `netlify`, `netlify-honeypot`, and field names are byte-identical to before.
- [ ] 3.3 Confirm `public/_redirects` (`/* /index.html 200`), `robots.txt`, `manifest.json`, `favicon.ico`, and `public/images/` stay in `public/` (Vite copies them to the build output). Verify: `ls public` shows all of them.
- [ ] 3.4 Fix `public/manifest.json` (D13): set `name` to `John Dennehy | Software Developer` and `short_name` to `John Dennehy`; delete the `logo192.png` and `logo512.png` icon entries (files do not exist); keep the favicon entry and all other keys. Verify: every `src` value in the manifest's `icons` array matches a file present in `public/`.

## 4. Dependencies and Vite config (D1, D5, D8, D9, D11)

- [ ] 4.1 Update `package.json` dependencies: `react` and `react-dom` to `^19`, `react-router-dom` to `^7`, `web-vitals` to `^4`, `react-device-detect` to `^2`. Remove `react-scripts`, `node-sass`. Verify: `npm install` completes with none of the removed packages in `node_modules`.
- [ ] 4.2 In `src/reportWebVitals.ts`, replace `getFID` with `getINP` in the dynamic import destructuring. Verify: file references `getINP`, not `getFID`.
- [ ] 4.3 Create `vite.config.js` at the root: `@vitejs/plugin-react`, `build.outDir: 'build'` (keeps the Netlify publish directory working unchanged), and a `test` block (`environment: 'jsdom'`, `globals: true`, `setupFiles: './src/setupTests.ts'`) with the `vitest/config` reference comment. Verify: `npx vite build` produces `build/index.html`.
- [ ] 4.4 Update `package.json` scripts: `start: vite`, `build: vite build`, `preview: vite preview`, `test: vitest`, `test:ci: vitest run`; delete `eject`; keep `format`. Remove `eslintConfig` and `browserslist` keys. Verify: `npm start` boots the dev server and the home page renders at the printed localhost URL.
- [ ] 4.5 Create `netlify.toml` at the root (D13): `[build]` with `command = "npm run build"` and `publish = "build"`. Verify: file exists at repo root with exactly those two settings.
- [ ] 4.6 Add Node version pinning (D13): `.nvmrc` containing `26`, and `"engines": { "node": ">=22.12" }` in `package.json`. Verify: `.nvmrc` prints a major version installed on this machine; `npm install` emits no engine warnings.

## 5. Tests (D7)

- [ ] 5.1 Add dev dependencies: `vite`, `@vitejs/plugin-react`, `vitest`, `jsdom`, `@testing-library/react@^16`, `@testing-library/jest-dom@^6`, `@testing-library/user-event@^14`. Verify: `npm install` succeeds; `npx vitest run` finds the (currently broken) suite and fails on the old test only.
- [ ] 5.2 Delete `src/App.test.js` (broken: imports non-existent `./App`). Create `src/app.test.tsx` that renders `<MemoryRouter><App/></MemoryRouter>` and asserts the header and footer content appear. Verify: `npm run test:ci` passes with zero failures.

## 6. TypeScript conversion (D12)

- [ ] 6.1 Add dev dependencies: `typescript@^5`, `@types/react`, `@types/react-dom`. Create strict `tsconfig.json` per D12 (`strict`, `noUncheckedIndexedAccess`, `jsx: 'react-jsx'`, `moduleResolution: 'bundler'`, `resolveJsonModule`, `isolatedModules`, `noEmit`). Add `"typecheck": "tsc --noEmit"` script and wire `"test:ci": "npm run typecheck && vitest run"`. Verify: `npx tsc --noEmit` runs (errors expected at this point — task 6.3 clears them).
- [ ] 6.2 Create `src/types.ts` exporting a `Project` interface covering every field the pages render from `src/data/projectsData.json` (derive it by reading both page components — every accessed field must be on the interface, genuinely-optional data fields typed optional). Add a typed wrapper module `src/data/projects.ts` that imports the JSON and exports `const projects: Project[]`. Verify: interface lists every field referenced in `portfolioPage.tsx` and `portfolioProjectDetailPage.tsx`.
- [ ] 6.3 Type all component and page props with explicit interfaces (no implicit `any` anywhere); type the detail page's route param via `useParams<{ id: string }>` and handle the projects lookup returning `Project | undefined` (render fallback content for unknown ids — matches the `site-routing` spec; do not throw). Verify: `npm run typecheck` exits 0.
- [ ] 6.4 Type `src/reportWebVitals.ts` (callback parameter typed `MetricHandler` from `web-vitals`) and confirm `src/index.tsx` needs no additional typing. Verify: `npm run typecheck` still exits 0 after the change.

## 7. Lint and format (D10)

- [ ] 7.1 Upgrade Prettier to `^3`, replace `jsxBracketSameLine` with `bracketSameLine` in `.prettierrc`, and update the `format` script glob to cover `.ts` and `.tsx` files. Verify: `npm run format` exits 0 and `npx prettier --check src` passes.
- [ ] 7.2 Create `eslint.config.js` (ESLint 9 flat config): `@eslint/js` recommended, `typescript-eslint` (recommended + recommendedTypeChecked via project service) for `.ts`/`.tsx`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier` last. Add dev deps: `eslint@^9`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`; drop `eslint-plugin-prettier`. Verify: `npx eslint src` exits 0 (warnings allowed, errors not).

## 8. End-to-end verification (all specs)

- [ ] 8.1 Run the full local gate from clean state: `rm -rf node_modules build && npm install && npm run test:ci && npm run build`. Verify: all commands exit 0 (type-check included via `test:ci`); `build/` contains `index.html`, JS and CSS bundles, `_redirects`, `robots.txt`, `manifest.json`, `favicon.ico`, and `images/`.
- [ ] 8.2 Verify every `site-routing` spec scenario manually against `npm run preview` serving `build/`: `/` (home), `/portfolio` (list), `/portfolio/<real id>` (detail), `/portfolio/unknown-id` (no crash), `/contact` (form), `/nonexistent` (redirects to `/`), scroll-to-top on link navigation. Verify: each scenario matches its spec's THEN clause.
- [ ] 8.3 Verify `build-system` spec scenarios: dev server boots with HMR (edit a component, see the update without reload), no 404s for favicon/manifest/entry in the network tab, and `build/index.html` still contains the hidden Netlify `contact` form with `bot-field` honeypot and `name`/`email`/`message` fields. Verify: all observed, none missing.
- [ ] 8.4 Verify `type-safety` spec scenarios: introduce a deliberate type error (e.g. wrong prop type), confirm `npm run test:ci` fails at the type-check step, then revert it. Verify: gate catches the error and the suite fails (not false-passes).
- [ ] 8.5 Confirm no runtime console errors on any route in the dev server (React 19 warnings acceptable only if pre-existing in behavior; no new errors from router, vitals, or TypeScript artifacts). Verify: browser console clean across the five routes.
- [ ] 8.6 Update `README.md` to match the migrated toolchain (D13): replace CRA-era setup text and commands with the final scripts (`start`, `build`, `preview`, `test`, `test:ci`, `typecheck`, `format`), document the Node requirement, and drop any mention of `react-scripts` or `eject`. Verify: every command the README lists exists in `package.json`, and `grep -i "react-scripts\|eject" README.md` returns nothing.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the four capability specs land in `openspec/specs/`.
- Update `AGENTS.md` after implementation: the "Code conventions" section's "JavaScript only" line becomes TypeScript (strict, `.tsx` components, `.ts` modules) and the "Commands" section gains `npm run typecheck` / `test:ci`.
- On deploy: Netlify picks up `netlify.toml` on the next deploy (build command/publish dir are now in-repo per D13), then smoke-test the live URLs from task 8.2.
