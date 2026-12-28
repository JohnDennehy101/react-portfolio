# Proposal

## Why

Recruiters' workflow often ends at "forward the CV to the hiring manager", but the site currently offers no CV at all — a visitor must ask for one by email. A one-click, always-current CV removes that friction. Generating it from the same structured data that powers the site means the CV can never drift from what the site claims.

## What Changes

- **New `/cv` page**: a data-driven, print-styled CV page rendering experience, education, skills, project highlights, and contact details from structured data — readable on-site and clean when printed to A4.
- **Build-time PDF generation**: a script uses the existing Playwright dependency to render the `/cv` page from the fresh production build to `john-dennehy-cv.pdf` inside the build output. Every build regenerates the PDF, so the downloadable file is fresh by construction — no committed binary, no drift, no manual export step.
- **Structured experience dataset**: a new `src/data/experienceData.json` (roles with dates and bullets, education) — authored once, human-verified — becomes the single source of truth for experience/education content. It feeds the `/cv` page and PDF, and the ML experiment's CV profile consumes it too (cross-change edit to `add-jd-suitability-experiment`), extending the single-source-of-truth pattern already established for skills.
- **Site config extended**: `src/data/siteConfig.ts` (from `add-project-case-studies`) gains contact fields (email, phone, LinkedIn, GitHub) so the CV's contact block has one editable source.
- **Download CTAs**: a CV link in the header nav (to `/cv`), and Download-CV-PDF buttons on the home page (near the about section) and the contact page, pointing at the generated PDF in the build output.
- **Depends on**: `add-project-case-studies` — the CV renders skills from its shared `skillsData.json` and contact/availability from its `siteConfig.ts`; if that change has not landed, this change's tasks are blocked at the data-model group (same dependency pattern as the ML experiment). **Path note**: if `add-go-backend-api` lands first, frontend paths gain the `frontend/` prefix at apply time.
- **Out of scope**: admin-managed CV content (belongs to `add-go-backend-api`; the data models are designed to slot into its `cv-content` schema), multiple CV variants (e.g. per-role tailoring — possible follow-up), and server-generated PDFs (a Go-served PDF endpoint is the agreed follow-up once `add-go-backend-api` lands — see the migration path in design D6; the data layer is already API-ready).

## Capabilities

### New Capabilities

- `cv-download`: The data-driven CV page, its print/PDF rendering pipeline, and the download entry points — experience/education content maintained as structured data with the site and downstream consumers (ML corpus) reading the same source.

### Modified Capabilities

- `site-routing`: the public route contract gains `/cv` (CV page); all existing routes and behaviors are unchanged. (Delta written assuming `add-project-case-studies`' `/skills` delta has been applied first.)

## Impact

- **Files**: new `src/pages/cvPage.tsx` + print SCSS, new `src/data/experienceData.json` + typed wrapper, `src/data/siteConfig.ts` (extended), `src/routes.ts`, header nav, home and contact pages (CTA buttons), new `scripts/generate-cv-pdf.mjs`, `package.json` (`build:cv` script), `.github/workflows/ci.yml` (PDF generation step in the checks job before artifact upload), `e2e/smoke.e2e.ts` (CV page + PDF link assertions), README/AGENTS.md. Cross-change: `add-jd-suitability-experiment` design D11 / task 3.2 revised to source experience entries from `experienceData.json`.
- **Dependencies**: none new — PDF generation reuses the existing `@playwright/test` devDependency and Chromium install already used by the e2e suite and deploy jobs.
- **Systems**: none external. The PDF is produced inside the existing build/deploy pipeline; Netlify serves it from the build output like any static asset.
- **Risks**: PDF generation adds a Chromium install + render step to CI (mitigated by reusing the existing Playwright cache pattern from the deploy jobs; the step runs after the build, before artifact upload); print layout regressions (mitigated by an e2e/visual check of the print-styled page and the generated PDF's page count); experience data drift between CV and ML corpus (mitigated by the single shared file — both read the same source).
