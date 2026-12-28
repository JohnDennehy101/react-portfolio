# Design

## Context

The site is a Vite + React 19 + TypeScript SPA with data-driven routes (`src/routes.ts`), projects from `src/data/projectsData.json`, and — once `add-project-case-studies` lands — a shared skills dataset (`src/data/skillsData.json`) and a site config (`src/data/siteConfig.ts`) holding availability. There is currently no structured experience/education content; the about section is a hardcoded paragraph. Playwright (`@playwright/test`) is already a devDependency, used by the e2e suite and the deploy jobs (which install Chromium with a cache). The CI `checks` job builds the app and uploads the `build/` directory as an artifact that the deploy jobs publish.

This change adds a `/cv` page, a build-time PDF generated from it, a structured experience dataset, and download CTAs. It depends on `add-project-case-studies` for `skillsData.json` and `siteConfig.ts`.

## Decisions

### D1 — `/cv` page: data-driven, print-styled

New `src/pages/cvPage.tsx` registered in `src/routes.ts` (header nav link added). Sections: contact block (from `siteConfig`), summary (from about-section content, moved into data), work experience, education, skills (grouped by category from `skillsData.json`), and selected project highlights (from `projectsData.json` — title, one-line summary, key results, links). All content comes from data files; the page component contains layout only.

Print behavior: a dedicated print stylesheet (`@media print`) hides the site header, footer, nav, and CTA buttons, and formats content for A4 (sensible margins, page-break rules avoiding breaks inside experience entries). On screen the page renders as a normal site page inside the layout.

### D2 — Structured experience dataset: single source of truth

New `src/data/experienceData.json` with a typed wrapper (mirroring `projects.ts`/`skills.ts`):

- `roles: { title, company, period, location?, bullets: string[] }[]` — most recent first
- `education: { qualification, institution, period, details? }[]`

Authored once, human-verified. Feeds the `/cv` page, the generated PDF, and — via cross-change edit — the ML experiment's profile builder (`add-jd-suitability-experiment` task 3.2 / design D11), replacing its planned LLM extraction of experience entries. Same single-source pattern as the skills dataset: the site and the ML corpus read the same file, so they cannot drift.

The about-section summary paragraph also moves into data (a `summary` field in `siteConfig.ts` or the experience dataset) so the CV summary and the home page about section share one source; the home about section is updated to read from it.

### D3 — PDF generation: fresh by construction, no committed binary

New `scripts/generate-cv-pdf.mjs` (plain Node, no new dependencies):

1. Starts `vite preview` against the just-completed production build (ephemeral port).
2. Uses the installed Playwright Chromium to open `/cv`, emulates print media, and calls `page.pdf({ format: 'A4', printBackground: true })`.
3. Writes `john-dennehy-cv.pdf` into the `build/` output directory.
4. Shuts the preview server down.

Wiring: `package.json` gains `"build:cv": "node scripts/generate-cv-pdf.mjs"`, run after `vite build`. In CI, the `checks` job gains a step after the build (and before the artifact upload): `npx playwright install chromium` (reusing the existing cache pattern from the deploy jobs) then `npm run build:cv`. Because the PDF is regenerated from the current data on every build and lives only in `build/` (gitignored), it cannot drift — there is no committed binary to go stale and no freshness gate needed. Locally, `npm run build && npm run build:cv` produces the same file.

The stable download URL is `/john-dennehy-cv.pdf` (served from the build output like any static asset; Netlify publishes `build/`).

### D4 — CTAs

- Header nav: a "CV" link to `/cv` (alongside the existing nav items, including the `/skills` link from `add-project-case-studies`).
- Home page: a "Download CV (PDF)" button near the about section, linking to `/john-dennehy-cv.pdf`.
- Contact page: a "Download CV (PDF)" button alongside the contact options.

All three are simple links/buttons; no new state or routing logic.

### D5 — Site config extended for contact details

`src/data/siteConfig.ts` (from `add-project-case-studies`) gains `email`, `phone?`, `linkedin`, `github` fields — the single editable source for the CV's contact block. The existing contact page is left as-is in this change (minimal diff); migrating it to read from `siteConfig` is a noted follow-up.

### D6 — Dependencies, ordering, and cross-change alignment

- Depends on `add-project-case-studies` (skills dataset, site config, header nav structure). If it has not landed, this change's data-model tasks are blocked; the PDF/CTA work can proceed against placeholder data.
- The `site-routing` delta is written assuming the `/skills` delta has been applied first (route list includes both `/skills` and `/cv`); if archiving order differs, adjust the delta's route list at archive time.
- Cross-change: `add-jd-suitability-experiment` design D11 and task 3.2 are revised so experience entries come from `experienceData.json` instead of LLM extraction — completing the single-source story for the whole CV profile (skills, projects, experience).
- Path note: if `add-go-backend-api` lands first and restructures into `frontend/` + `backend/`, prefix frontend paths at apply time; the data models slot into its planned `cv-content` schema.
- The PDF step must not foreclose the future Go backend: generation runs against the static frontend build only, and the data files map to the future `cv-content` API.
- **Migration path (agreed at review)**: when `add-go-backend-api` lands, a follow-up spec moves PDF generation to a Go endpoint — the structured datasets swap to the API-served `cv-content` schema without touching the `/cv` page or the ML corpus, and the build-time script is retired. A further follow-up can generate JD-tailored CVs via the runtime JD-matcher. Until then, the build-time PDF satisfies the requirement with zero runtime infrastructure.

## Alternatives considered

- **Committed, manually exported PDF**: rejected — drifts from site content the moment data changes; no forcing function to regenerate.
- **Client-side print only (browser Save-as-PDF)**: rejected as the sole mechanism — formatting depends on the visitor's browser and it is not one click; kept as an implicit benefit of the print stylesheet (D1) alongside the generated PDF.
- **react-pdf or similar PDF library**: rejected — new dependency and a second layout implementation to keep in sync; rendering the actual `/cv` page guarantees the PDF matches the site.
- **Server-generated PDF via the Go backend**: deferred — needs `add-go-backend-api`; the build-time approach needs no backend and satisfies the requirement now.
- **Hardcoded CV content in the page component**: rejected — cannot feed the ML corpus and drifts from projects/skills data.
