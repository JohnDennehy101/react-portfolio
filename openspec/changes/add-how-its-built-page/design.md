# Design

## Context

The site is a Vite + React 19 + TypeScript SPA with data-driven routes (`src/routes.ts`). By the time this change is applied, the site will have (per the in-flight changes): structured project case studies, a shared skills dataset, a site config (`src/data/siteConfig.ts`) with availability and contact fields, a `/cv` page with a build-time PDF, and an ML experiment under `ml/` with a comparison report. None of that engineering is currently visible to visitors. The deploy-environments work established three environments (preview / staging / production) with real URLs.

This change adds a `/how-its-built` page telling that story. It depends on `add-project-case-studies` for `siteConfig.ts`.

## Decisions

### D1 — Route, page, and nav

New route `/how-its-built` registered in `src/routes.ts`, new `src/pages/howItsBuiltPage.tsx`, and a header nav link. The `site-routing` delta is written assuming the `/skills` (add-project-case-studies) and `/cv` (add-cv-download) deltas have been applied first — the route list includes all of them; adjust at archive time if the order differs.

### D2 — Structured content data, layout-only component

New `src/data/howItsBuiltData.json` with a typed wrapper (mirroring `projects.ts`/`skills.ts`/`experience.ts`):

- `sections: { id, title, paragraphs: string[], diagram?: string, listItems?: string[] }[]` — the six sections in display order: architecture & stack, CI/CD & deploy environments, testing strategy, data layer & flow, ML experiment, roadmap
- `mlExperiment: { status: 'planned' | 'in-progress' | 'complete', reportUrl?: string, summary: string }` — separate so the status logic is explicit

The page component maps over the data and renders; it contains no prose. This keeps the site's data-driven convention uniform (every content page reads from a data file) and lets the future admin API serve this content without component changes. Diagrams are referenced by path (D3); the environments table and ML status are rendered by dedicated blocks (D4, D5), not generic paragraphs.

### D3 — Authored diagrams

Three images in `public/images/how-its-built/`: `site-architecture.png`, `ci-pipeline.png`, `data-flow.png` — authored with draw.io or Excalidraw, exported as optimized PNG, same convention as the project architecture diagrams (`public/images/architecture/`). Referenced from the section data. Diagrams are authored (not auto-generated from code) and kept honest by review at content-authoring time; regenerating them when the architecture changes is part of the content workflow documented in the README.

### D4 — Environment facts from siteConfig

`src/data/siteConfig.ts` gains `environments: { name: string; url: string }[]` (preview / staging / production with their real URLs). The CI/CD section renders the environments table from this list; trigger descriptions remain authored prose in the section data. One editable source for the URLs — the same file the availability signal and CV contact block read from.

### D5 — Honest ML status block

The ML experiment section renders from `mlExperiment` in the content data: a status badge (planned / in progress / complete), an authored summary, and a report link rendered only when `status === 'complete'` and `reportUrl` is set. Until `add-jd-suitability-experiment` is implemented and its `ml/REPORT.md` exists, the data says `in-progress` (or `planned`) with no link — the page never overclaims. When the report lands, updating two fields in the data file flips the section to complete with the GitHub link to `ml/REPORT.md`.

### D6 — Roadmap section

Authored `listItems` in the section data: Go backend + admin-managed content, runtime JD matcher, Go-served/tailored CVs, blog posts. Wording reviewed at authoring time to stay honest about what is planned vs. in progress.

### D7 — Verification and docs

- E2E: extend `e2e/smoke.e2e.ts` — `/how-its-built` renders its section headings, the header nav contains the link, and the environments table shows the staging URL from siteConfig.
- Completeness test (vitest, same pattern as the case-studies check): every section has non-empty title and paragraphs; every `diagram` path resolves to a file in `public/images/how-its-built/`; `mlExperiment.status` is a valid value and `reportUrl` is present iff status is complete.
- README/AGENTS.md: the new route, the content data schema, the diagram authoring workflow, and the ML status update procedure.

## Alternatives considered

- **Hardcoded prose in the page component**: rejected — breaks the site's uniform data-driven convention and would need component edits for every content change; the future admin API couldn't serve it without a rewrite.
- **Auto-generated diagrams from code/infrastructure**: rejected for now — tooling complexity disproportionate to three stable diagrams; authored images reviewed at content time keep them honest.
- **A full blog platform**: rejected — out of scope; this is one authored page, and blog posts remain repo markdown linked from it later.
- **Folding the content into the home or about page**: rejected at review — a first-class route with a nav link is findable in one click and directly linkable (recruiters share links).
