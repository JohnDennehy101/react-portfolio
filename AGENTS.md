# AGENTS.md

Personal portfolio site. React 19 + Vite 7 + TypeScript (strict) + SCSS.

## Roadmap

1. ~~Migrate to React 19 and Vite, update all dependencies.~~ **Done.**
2. Restructure into a full-stack monorepo with a Go API backend.
3. Add i18n support for multi-language content (react-i18next or similar).

## Commands

- `npm start` — dev server (Vite, HMR enabled)
- `npm run build` — production build (outputs to `build/`)
- `npm run preview` — serve production build locally
- `npm test` — tests (Vitest, watch mode)
- `npm run test:ci` — typecheck + tests (CI gate)
- `npm run test:e2e` — Playwright smoke suite (`e2e/`, Chromium); set `PLAYWRIGHT_BASE_URL` to target a deployed URL
- `npm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `npm run lint` — ESLint over `src/` (CI gate)
- `npm run format` — format with Prettier (`./.prettierrc`)
- `npm run format:check` — Prettier check without writing (CI gate)

## Code conventions

- TypeScript strict mode. `.tsx` for components/pages, `.ts` for modules/utils. No implicit `any`.
- SCSS for styling, files in `src/scss/`.
- Prettier enforced: no semicolons, single quotes, no trailing commas, 140 print width.
- ESLint 9 flat config (`eslint.config.js`) with typescript-eslint recommendedTypeChecked.
- Pages in `src/pages/`, shared components in `src/components/`, static content in `src/data/`, pure functions in `src/utils/`.
- React Router v7 with layout routes (`<Outlet />`). Route config in `src/routes.ts`, layout in `src/components/Layout.tsx`.
- Device detection via `src/utils/device.ts` (`getDeviceType()`, `getDeviceId()`) — never import `react-device-detect` directly in components.
- Project navigation helpers in `src/utils/projects.ts` (`getPreviousProject()`, `getNextProject()`).
- Path alias: none currently — use relative imports.

## Spec-driven development

This project uses OpenSpec (`openspec/` directory):

- Specs live in `openspec/specs/`; change proposals in `openspec/changes/`.
- Workflows are installed as skills: propose, apply-change, update-change, archive-change, explore, sync-specs (see `.agents/skills/`).
- Use `npx @fission-ai/openspec list` to see active changes.
- Substantive changes should go through a proposal (`/openspec-propose`) before implementation.
