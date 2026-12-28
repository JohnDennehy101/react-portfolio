# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers) and the `project-case-studies`, `skills-showcase`, `site-presentation`, and `site-routing` specs. **Path note**: if `add-go-backend-api` lands first and restructures the repo into `frontend/` + `backend/`, prefix frontend paths (`src/` → `frontend/src/`, `public/` → `frontend/public/`, `e2e/` → `frontend/e2e/`) at apply time (D5).

## 1. Data model (D1, D7, D9, D11, D12)

- [ ] 1.1 Extend the `Project` interface in `src/types.ts` with the optional case-study fields (`problem`, `role`, `stackRationale`, `architecture`, `challenges`, `outcomes`, `improvements`, `demoVideoUrl?`, `featured?`), metadata fields (`duration`, `teamSize`, `projectType`), `keyResults: string[]`, and `skillUsage: { skillId: string; usedFor: string }[]`. Verify: `npm run build` (or `tsc --noEmit`) passes with the existing data unchanged (all new fields optional).
- [ ] 1.2 Add the `Skill` interface to `src/types.ts` (`id`, `name`, `category`, `years`, `projectIndices`) and create `src/data/skillsData.json` plus a typed wrapper `src/data/skills.ts` mirroring the `projects.ts` pattern. Verify: build passes; the wrapper exports a typed empty-or-partial dataset.
- [ ] 1.3 Create `src/data/siteConfig.ts` — the single editable source for availability (`openToWork: boolean`, `location: string`, `remotePreference: string`, optional `noticePeriod?: string`), typed and exported. Verify: build passes; the config is importable from components.

## 2. Detail-page case-study components (D2, D3, D7, D9, D11)

- [ ] 2.1 Create the case-study section components under `src/components/caseStudy/`: a generic section wrapper, stack-rationale list, challenges list, outcomes list, improvements list, architecture section (description + optional diagram image), demo video embed (privacy-enhanced `youtube-nocookie.com` iframe, `loading="lazy"`, rendered only when `demoVideoUrl` is present), and a skills section that joins `project.skillUsage` with the shared skills dataset on `skillId` (rendering name, years of experience, and the per-project `usedFor` note). Verify: components compile; each renders nothing (or is not rendered) when its data is absent.
- [ ] 2.2 Compose the sections in `src/pages/portfolioProjectDetailPage.tsx` in the order problem → role → stack rationale → architecture → challenges → outcomes → improvements → skills → demo video, all driven by the project data with no per-project JSX. Extend the sidebar overview to render `keyResults` at the top, then `duration`, `teamSize`, and `projectType`. Keep the existing background paragraph, static previews, and prev/next navigator unchanged. Verify: with the current data (no case-study fields), the detail page renders exactly as before — `npm run build` succeeds and the existing e2e smoke suite still passes.

## 3. List page: featured hero and filters (D4)

- [ ] 3.1 Add the featured hero to `src/pages/portfolioPage.tsx`: render the project flagged `featured: true` as a hero above the list; render no hero when no project is flagged. Verify: with no `featured` flag in the data, the list page renders as before; with a flag set on a sample entry, the hero appears.
- [ ] 3.2 Add technology and category filter chips derived from the data (union across all projects), with local React state, OR-within-dimension / AND-across-dimensions semantics, and full-list restore when all chips are deactivated. Verify: activating a chip narrows the list to matching projects; deactivating all chips restores all four; no URL changes occur.

## 4. Skills page (D8)

- [ ] 4.1 Create `src/pages/skillsPage.tsx` rendering the skills matrix grouped by category (name, years of experience, links to evidence projects at `/portfolio/:index`), register the `/skills` route in `src/routes.ts`, and add a header nav link. Verify: `/skills` renders inside the layout; a sample skill row links through to its project detail page; unknown routes still redirect to home.

## 5. Site-wide recruiter signals (D10, D12)

- [ ] 5.1 Social preview metadata: add base title/description/Open Graph tags to `public/index.html`, create `public/og-image.png`, and implement a dependency-free `usePageMeta` hook (sets `document.title` and `description`/`og:title`/`og:description`/`og:image`/`twitter:card` meta tags) wired into every route — home, portfolio, project detail (using the project's title and banner image), skills, and contact. OG image URLs use the absolute production origin (`https://johndennehy.ie/...`). Verify: navigating between routes updates `document.title` and the meta tags (unit test or manual check in the preview build); `index.html` contains the base OG tags.
- [ ] 5.2 Availability signal: render the `siteConfig` availability as a short line on the contact page (always visible, stating current status) and as a compact badge in the site header on every page when `openToWork` is true (hidden otherwise). Verify: editing `siteConfig.ts` updates both render sites; the header badge disappears when `openToWork` is false.

## 6. Media plumbing (D3)

- [ ] 6.1 Create `public/images/architecture/` and add diagram image entries to the data model path convention (`/images/architecture/<project-slug>.png`). Verify: a placeholder diagram placed at the conventional path renders in the architecture section of a project whose data references it.

## 7. Content authoring (D6, D7, D9, D11)

- [ ] 7.1 Author the shared skills dataset: human-verified `src/data/skillsData.json` covering all technologies across the four projects — each skill with category, honest years of experience, and at least one project evidence reference. Verify: every technology named in any project's `technologies` has a corresponding skill entry; every `projectIndices` reference resolves to a valid project.
- [ ] 7.2 Movies App (`projectsData.json` index 0): write and add full case-study content — problem, role, stack rationale per key technology, architecture description + diagram (authored in draw.io/Excalidraw, exported to `public/images/architecture/movies-app.png`), at least two challenges with solutions, outcomes, improvements; metadata (duration, teamSize, projectType); 1–2 quantified `keyResults`; `skillUsage` notes for its key skills; set `featured: true`; record a 30–60s demo video (unlisted YouTube is fine) and add `demoVideoUrl`. Verify: the detail page renders every section with real content; the list page shows the Movies App hero.
- [ ] 7.3 Activity Planner (index 1): same full field set including metadata, `keyResults`, and `skillUsage`, diagram at `public/images/architecture/activity-planner.png`; `demoVideoUrl` optional. Verify: detail page renders all populated sections.
- [ ] 7.4 Gym App (index 2): same full field set including metadata, `keyResults`, and `skillUsage`, diagram at `public/images/architecture/gym-app.png`; `demoVideoUrl` optional. Verify: detail page renders all populated sections.
- [ ] 7.5 Placemarks (index 3): same full field set including metadata, `keyResults`, and `skillUsage`, diagram at `public/images/architecture/placemarks.png`; `demoVideoUrl` optional. Verify: detail page renders all populated sections.
- [ ] 7.6 Set the real availability values in `src/data/siteConfig.ts` (open-to-work status, location, remote preference). Verify: the contact page and header badge reflect the values.

## 8. Completeness enforcement and e2e extension (D1, D2, D7, D11)

- [ ] 8.1 Add an automated completeness check (vitest test or script) asserting every project in `src/data/projectsData.json` has non-empty problem, role, stackRationale, architecture.description, architecture.diagram, challenges, outcomes, improvements, duration, teamSize, projectType, keyResults, and skillUsage; that every `skillUsage[].skillId` resolves to an entry in `skillsData.json`; and that every skill has at least one valid `projectIndices` reference. Verify: the check fails when a field is emptied or a skillId is broken on a sample entry and passes on the complete dataset; wire it into the existing test command.
- [ ] 8.2 Extend `e2e/smoke.e2e.ts` with assertions that a project detail page renders its case-study sections (e.g. problem and challenges headings visible), key results in the sidebar, and skills section, that the list page renders the featured hero and filter chips, and that `/skills` renders the matrix with a working cross-link to a project detail page. Verify: `npm run test:e2e` passes against a local preview build; all pre-existing assertions still pass unchanged.

## 9. Documentation

- [ ] 9.1 Update `README.md` and `AGENTS.md` with the case-study data model (field reference), the shared skills dataset (schema and single-source-of-truth rule, including its consumption by the ML experiment), the `/skills` route, the site config (availability) and social preview conventions (OG image, absolute production URLs), the content-authoring workflow (where diagrams live, video conventions), and any new commands. Verify: every command and path named in the docs exists as written.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `project-case-studies`, `skills-showcase`, and `site-presentation` specs land in `openspec/specs/` and the `site-routing` delta is applied.
- The case-study content and skills dataset authored here are the raw material for the future "how this site is built" page and for blog posts; the data models (D1, D7) are the contracts the future admin-managed `projects-content`/`cv-content` APIs (in `add-go-backend-api`) must serve.
- `add-jd-suitability-experiment`'s corpus builder (its task 3.2) consumes `src/data/skillsData.json` — that change's design and tasks have been revised to match; apply this change's task 7.1 before running the ML corpus builder.
- Queued as separate follow-up specs: CV/PDF download, a public demo page for the ML JD-matcher (after the runtime feature lands), and the "how this site is built" page.
