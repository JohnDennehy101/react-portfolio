# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers) and the `cv-download` and `site-routing` specs. **Dependency**: this change consumes `skillsData.json` and `siteConfig.ts` from `add-project-case-studies` — apply that change first (or stub the data). **Path note**: if `add-go-backend-api` lands first and restructures the repo into `frontend/` + `backend/`, prefix frontend paths (`src/` → `frontend/src/`, `public/` → `frontend/public/`, `e2e/` → `frontend/e2e/`, script working directories) at apply time (D6).

## 1. Data model (D2, D5)

- [ ] 1.1 Create `src/data/experienceData.json` with the schema from D2 (`roles: { title, company, period, location?, bullets: string[] }[]`, `education: { qualification, institution, period, details? }[]`), the corresponding interfaces in `src/types.ts`, and a typed wrapper `src/data/experience.ts` mirroring the `projects.ts` pattern. Verify: `npm run build` (or `tsc --noEmit`) passes with an empty-or-partial dataset.
- [ ] 1.2 Extend `src/data/siteConfig.ts` with contact fields (`email`, `phone?`, `linkedin`, `github`) and a `summary` string (the professional summary paragraph). Verify: build passes; the config exports the new fields.
- [ ] 1.3 Move the about-section summary paragraph out of `src/components/aboutSection.tsx` into the `siteConfig.summary` field and have the home about section read from it. Verify: the home page renders the same text as before; editing `siteConfig.summary` changes the home page text.

## 2. `/cv` page (D1)

- [ ] 2.1 Create `src/pages/cvPage.tsx` rendering the sections from D1 — contact block (siteConfig), summary (siteConfig), work experience and education (experienceData), skills grouped by category (skillsData), selected project highlights (projectsData: title, summary, key results, links) — with layout only in the component, no hardcoded CV content. Register the `/cv` route in `src/routes.ts` and add a "CV" link to the header nav. Verify: `/cv` renders inside the layout with placeholder data; unknown routes still redirect to home.
- [ ] 2.2 Add the print stylesheet for the CV page (`@media print`): hide site header, footer, nav, and CTA buttons; A4-appropriate margins; page-break rules that avoid breaking inside experience entries. Verify: emulating print media (DevTools or Playwright `emulateMedia`) shows only CV content formatted for A4.

## 3. PDF generation pipeline (D3)

- [ ] 3.1 Write `scripts/generate-cv-pdf.mjs`: start `vite preview` against the current `build/` on an ephemeral port, open `/cv` with the installed Playwright Chromium, emulate print media, call `page.pdf({ format: 'A4', printBackground: true })`, write `john-dennehy-cv.pdf` into `build/`, and shut the server down. Add `"build:cv": "node scripts/generate-cv-pdf.mjs"` to `package.json`. Verify: `npm run build && npm run build:cv` produces `build/john-dennehy-cv.pdf`; the PDF opens and contains the CV content (check page count and extractable text).
- [ ] 3.2 Add the PDF step to the `checks` job in `.github/workflows/ci.yml` after the build step and before the artifact upload: `npx playwright install chromium` (reusing the existing cache pattern from the deploy jobs) then `npm run build:cv`. Verify: YAML parses (`npx -y yaml-lint .github/workflows/ci.yml`); the uploaded `build` artifact includes `john-dennehy-cv.pdf` on the next CI run.

## 4. Download CTAs (D4)

- [ ] 4.1 Add a "Download CV (PDF)" button on the home page near the about section, linking to `/john-dennehy-cv.pdf`. Verify: the button renders and its href points at the PDF path.
- [ ] 4.2 Add a "Download CV (PDF)" button on the contact page alongside the contact options, linking to `/john-dennehy-cv.pdf`. Verify: the button renders and its href points at the PDF path.

## 5. Content authoring (D2, D5)

- [ ] 5.1 Author the real content: `src/data/experienceData.json` (all roles with honest bullets, education) and the `siteConfig.ts` contact fields + summary. Verify: every role has at least one bullet; the `/cv` page renders the complete CV with real content; the home about section shows the summary from siteConfig.

## 6. Verification (D1, D3)

- [ ] 6.1 Extend `e2e/smoke.e2e.ts`: `/cv` renders its sections (experience, skills, contact headings visible), the header nav contains the CV link, and the home and contact pages show the PDF download button with the correct href. Verify: `npm run test:e2e` passes against a local preview build; all pre-existing assertions still pass unchanged.
- [ ] 6.2 Verify the generated PDF end-to-end locally: run `npm run build && npm run build:cv`, open `build/john-dennehy-cv.pdf`, and confirm it matches the `/cv` page content (same roles, skills, contact details) and prints on A4 without clipped content. Verify: PDF content matches the page; regenerate after a data edit and confirm the PDF changes (freshness by construction).

## 7. Documentation

- [ ] 7.1 Update `README.md` and `AGENTS.md` with the `/cv` route, the experience dataset schema (single-source-of-truth rule, including its consumption by the ML experiment), the `build:cv` command and where the PDF lands, and the CTA conventions. Verify: every command and path named in the docs exists as written.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `cv-download` spec lands in `openspec/specs/` and the `site-routing` delta is applied (route list assumes the `/skills` delta from `add-project-case-studies` is already applied — adjust at archive time if the order differs).
- `add-jd-suitability-experiment`'s profile builder (its task 3.2) now sources experience entries from `src/data/experienceData.json` — that change's design and tasks have been revised to match; apply this change's task 5.1 before running the ML profile builder.
- Follow-up noted in design (D5): migrate the contact page to read contact details from `siteConfig.ts` so there is one editable source everywhere.
- Queued as separate follow-up specs: a Go-served CV/PDF endpoint (after `add-go-backend-api` lands — see the migration path in design D6; the data layer is already API-ready), per-role CV variants, JD-tailored CVs via the runtime JD-matcher, a public demo page for the ML JD-matcher, and the "how this site is built" page.
