# Proposal

## Why

The portfolio's project pages currently present each project as a title, a one-paragraph overview, a single background paragraph, and two screenshots. That reads as a list of things built, not evidence of engineering depth. Recruiters evaluating a full-stack candidate look for problem-solving, decision-making, honest reflection, and proof of skills — a structured case study per project (problem, role, stack rationale, architecture, challenges and solutions, outcomes, lessons), per-project skills evidence, and a skills matrix that cross-links every skill to the projects demonstrating it demonstrate exactly that, and turn the portfolio from a gallery into an argument for hiring him.

Recruiters skim for 30 seconds before deep-diving: key results must be visible above the fold, shared links must render an informative preview card, and availability must be obvious without hunting. A single shared skills dataset powering both the site and the ML experiment's CV corpus adds a second story: one structured data model with multiple consumers, instead of duplicated content that drifts.

## What Changes

- **Extended project data model**: `Project` gains case-study fields — `problem`, `role`, `stackRationale` (per-technology reasons), `architecture` (description + diagram image), `challenges` (structured challenge/solution pairs), `outcomes`, `improvements` ("what I'd do differently"), optional `demoVideoUrl`, a `featured` flag — plus metadata fields (`duration`, `teamSize`, `projectType`), `keyResults` (1–2 quantified results shown above the fold in the sidebar), and `skillUsage` (per-project "what I used this skill for" notes referencing the shared skills dataset). Fields are optional in the type during incremental authoring; a completeness test enforces the full set for all projects at the end.
- **Shared skills dataset**: a new `src/data/skillsData.json` — the single source of truth for skills (name, category, years of experience, evidence references to projects). It powers the site's skills UI (per-project skills sections and the `/skills` page) and is consumed by the ML experiment's corpus builder (`add-jd-suitability-experiment`), replacing that change's planned re-extraction of skills from repo content. Skills are presented as years plus project evidence — no self-assessed proficiency levels.
- **Case-study detail pages**: the project detail page is restructured into data-driven sections (new presentational components, no per-project hardcoded JSX), rendering each section when its data is present, plus a skills section (years of experience + usage evidence per technology) and metadata + key results in the overview sidebar. Existing elements (hero image, overview sidebar with links, static previews, prev/next navigator, unknown-id fallback) are preserved.
- **New `/skills` page**: a skills matrix grouped by category, each skill showing years of experience and links to the project detail pages that demonstrate it (skill → proof in one click). Route registered in `src/routes.ts`, header nav link added; `site-routing` spec delta updated accordingly.
- **Site-wide recruiter signals**: per-route social preview metadata (page title, description, Open Graph tags with a site OG image; project pages use their banner imagery) so shared links render proper preview cards; and an availability signal (open-to-work status, location, remote preference) from a single editable site config, shown on the contact page and as a compact header badge.
- **Media from data**: architecture diagrams as image files in `public/images/architecture/` (one per project, responsive); demo videos as YouTube URLs embedded via privacy-enhanced `youtube-nocookie` iframes, lazy-loaded, section hidden when no URL.
- **Portfolio list page upgrades**: a featured-project hero (driven by the `featured` data flag) and client-side technology/category filter chips (multi-select, combinable; default view lists all projects).
- **Content authoring for all 4 projects** (Movies App, Activity Planner, Gym App, Placemarks) plus the skills dataset — the manual work: full case-study content per project, metadata, key results, per-project skill usage notes, one architecture diagram each, demo videos for projects with live demos (minimum: the featured project), and the human-verified skills dataset.
- **Smoke suite extension**: the Playwright suite gains assertions that case-study sections render on a project detail page, the list page shows the hero and filters, and `/skills` renders with working cross-links.
- **Out of scope**: slug-based routes and admin-managed content (belong to `add-go-backend-api`; new fields are designed to slot into its `projects-content`/`cv-content` schemas), URL-query-state filters (possible follow-up), in-repo video hosting, case studies for projects beyond the current 4, testimonials (only if genuine quotes exist), CV/PDF download, a public ML demo page, and the "how this site is built" page (all separate follow-up specs).
- **Depends on**: nothing. **Cross-change note**: `add-jd-suitability-experiment`'s corpus builder (its task 3.2) now consumes this change's shared skills dataset; its other work proceeds in parallel. **Path note**: if `add-go-backend-api` lands first, frontend paths gain the `frontend/` prefix at apply time; the data-model design already anticipates the backend's schemas.

## Capabilities

### New Capabilities

- `project-case-studies`: How portfolio projects are presented as evidence of engineering depth — structured case-study sections on detail pages, per-project skills evidence, metadata and key results, data-driven rendering, architecture/demo media from data, and list-page browsing features (featured hero, filters).
- `skills-showcase`: The shared skills dataset (single source of truth for skills with years of experience and project evidence) and the `/skills` page that cross-links every skill to the projects demonstrating it.
- `site-presentation`: The site-wide signals that orient a recruiter in the first seconds — per-route social preview metadata for shared links and a visible availability signal from a single editable source.

### Modified Capabilities

- `site-routing`: the public route contract gains `/skills` (skills matrix page); all existing routes and behaviors are unchanged.

## Impact

- **Files**: `src/types.ts`, `src/data/projectsData.json`, new `src/data/skillsData.json` + wrapper, new `src/data/siteConfig.ts`, `src/routes.ts`, header nav, `public/index.html` (base meta/OG tags), new `public/og-image.png`, new `usePageMeta` hook, `src/pages/portfolioPage.tsx`, `src/pages/portfolioProjectDetailPage.tsx`, new `src/pages/skillsPage.tsx`, new section components + SCSS under `src/components/` and `src/scss/`, `public/images/architecture/` (4 diagrams), `e2e/smoke.e2e.ts` (new assertions), README project-structure section. Cross-change: `add-jd-suitability-experiment` design/tasks revised to consume the shared dataset.
- **Dependencies**: none new — social metadata uses a small dependency-free hook; YouTube embeds are native iframes; diagrams are static images.
- **Systems**: none. Demo videos are uploaded to YouTube manually (unlisted is fine) and referenced by URL. OG images are referenced by absolute production URL (`https://johndennehy.ie/...`).
- **Effort note**: the dominant cost is content authoring (4 projects × full field set + 4 diagrams + demo videos + skills dataset), not code. Tasks are split per project so progress is incremental and each project's page improves independently.
- **Risks**: incomplete case studies shipping silently (mitigated by optional-during-authoring fields plus a final completeness test); e2e smoke assertions breaking on redesign (mitigated by preserving existing headings and extending rather than replacing assertions); diagram image weight (mitigated by optimized exports); skills dataset drift between site and ML consumers (mitigated by the single shared file — both read the same source); social crawlers that don't execute JS see only the base tags in `index.html` (mitigated by complete base tags for the home route; major platforms' crawlers execute JS).
