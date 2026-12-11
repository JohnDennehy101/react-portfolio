# AGENTS.md

Personal portfolio site. Currently a Create React App project (React 17, JavaScript, SCSS).

## Roadmap

1. Migrate to React 19 and Vite, update all dependencies.
2. Restructure into a full-stack monorepo with a Go API backend.

Treat the current CRA setup as transitional. New work should not deepen CRA-specific patterns (react-scripts config, `eject`, CRA-specific ESLint presets).

## Commands

- `npm start` — dev server (currently react-scripts)
- `npm run build` — production build
- `npm test` — tests (Jest via react-scripts)
- `npm run format` — format with Prettier (`./.prettierrc`)

## Code conventions

- JavaScript only (no TypeScript yet). SCSS for styling, files in `src/scss/`.
- Prettier enforced: no semicolons, single quotes, no trailing commas, 140 print width.
- Pages in `src/pages/`, shared components in `src/components/`, static content in `src/data/`.
- React Router v5 routing; will move to v6+ as part of the React 19 migration.

## Spec-driven development

This project uses OpenSpec (`openspec/` directory):

- Specs live in `openspec/specs/`; change proposals in `openspec/changes/`.
- Workflows are installed as skills: propose, apply-change, update-change, archive-change, explore, sync-specs (see `.agents/skills/`).
- Use `npx @fission-ai/openspec list` to see active changes.
- Substantive changes should go through a proposal (`/openspec-propose`) before implementation.
