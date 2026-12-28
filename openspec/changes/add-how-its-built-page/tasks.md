# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers) and the `how-its-built` and `site-routing` specs. **Dependency**: this change extends `siteConfig.ts` from `add-project-case-studies` — apply that change first (or stub the config). **Path note**: if `add-go-backend-api` lands first and restructures the repo into `frontend/` + `backend/`, prefix frontend paths (`src/` → `frontend/src/`, `public/` → `frontend/public/`, `e2e/` → `frontend/e2e/`) at apply time.

## 1. Data model (D2, D4)

- [ ] 1.1 Create `src/data/howItsBuiltData.json` with the schema from D2 (`sections: { id, title, paragraphs: string[], diagram?: string, listItems?: string[] }[]` and `mlExperiment: { status, reportUrl?, summary }`), the corresponding interfaces in `src/types.ts`, and a typed wrapper `src/data/howItsBuilt.ts` mirroring the `projects.ts` pattern. Verify: `npm run build` (or `tsc --noEmit`) passes with an empty-or-partial dataset.
- [ ] 1.2 Extend `src/data/siteConfig.ts` with `environments: { name: string; url: string }[]` (preview / staging / production with their real URLs). Verify: build passes; the config exports the environments list.

## 2. Page and routing (D1)

- [ ] 2.1 Create `src/pages/howItsBuiltPage.tsx`: map over the sections data rendering title, paragraphs, optional diagram image, and optional list; render the environments table from `siteConfig.environments` inside the CI/CD section; render the ML status block from `mlExperiment` (status badge, summary, report link only when status is complete and reportUrl is set). Register the `/how-its-built` route in `src/routes.ts` and add a header nav link. Verify: `/how-its-built` renders inside the layout with placeholder data; unknown routes still redirect to home; the ML block shows no report link while status is not complete.

## 3. Diagrams (D3)

- [ ] 3.1 Create `public/images/how-its-built/` and author the three diagrams — `site-architecture.png` (frontend, hosting, planned Go backend), `ci-pipeline.png` (checks → preview/staging/production with triggers), `data-flow.png` (structured datasets → site, CV PDF, ML corpus) — with draw.io or Excalidraw, exported as optimized PNGs. Reference them from the section data. Verify: each diagram displays in its section on the page; file sizes are reasonable for web use.

## 4. Content authoring (D2, D5, D6)

- [ ] 4.1 Author the real content in `src/data/howItsBuiltData.json`: all six sections with honest, specific prose (architecture & stack, CI/CD & deploy environments with trigger descriptions, testing strategy, data layer & flow, roadmap list items); set `mlExperiment` to its true current status (`planned` or `in-progress`, no reportUrl) with an accurate summary. Verify: the page renders the complete story with real content; no section overclaims unfinished work; the environments table shows the real URLs from siteConfig.

## 5. Verification (D7)

- [ ] 5.1 Add a completeness test (vitest, same pattern as the case-studies check): every section has a non-empty title and paragraphs; every `diagram` path resolves to a file in `public/images/how-its-built/`; `mlExperiment.status` is a valid value and `reportUrl` is present if and only if status is `complete`. Verify: the test fails on a deliberately broken entry (empty paragraphs, bad diagram path, reportUrl with non-complete status) and passes on the real data; wire it into the existing test command.
- [ ] 5.2 Extend `e2e/smoke.e2e.ts`: `/how-its-built` renders its section headings, the header nav contains the link, and the environments table shows the staging URL. Verify: `npm run test:e2e` passes against a local preview build; all pre-existing assertions still pass unchanged.

## 6. Documentation

- [ ] 6.1 Update `README.md` and `AGENTS.md` with the `/how-its-built` route, the content data schema, the diagram authoring workflow (where diagrams live, when to regenerate them), and the ML status update procedure (flipping `mlExperiment` to complete with the report URL when `ml/REPORT.md` lands). Verify: every command and path named in the docs exists as written.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `how-its-built` spec lands in `openspec/specs/` and the `site-routing` delta is applied (route list assumes the `/skills` and `/cv` deltas are already applied — adjust at archive time if the order differs).
- When `add-jd-suitability-experiment` is implemented and `ml/REPORT.md` exists, update `mlExperiment` in `src/data/howItsBuiltData.json` to `complete` with the GitHub URL of the report — the page then links to it automatically (task 6.1 documents this).
- The page's content is the seed for blog posts; the roadmap section should be reviewed whenever a queued spec (Go backend, runtime JD matcher, Go-served CV) is started or completed, so the page never goes stale.
