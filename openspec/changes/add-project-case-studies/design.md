# Design

## Context

The portfolio currently renders each project from `src/data/projectsData.json` (typed by the `Project` interface in `src/types.ts`, exposed via `src/data/projects.ts`). The detail page (`src/pages/portfolioProjectDetailPage.tsx`) shows a hero image, a sidebar overview, one "Project Background" paragraph, and static preview images. The list page (`src/pages/portfolioPage.tsx`) maps all projects with no hero or filtering. Routes are data-driven via `src/routes.ts`. Four projects exist, addressed by array index in the URL (`/portfolio/:id`).

This change adds structured case-study depth, per-project skills evidence, project metadata, a `/skills` page, list-page browsing features, and site-wide recruiter signals (social preview metadata, availability). It must not break the existing e2e smoke suite (`e2e/smoke.e2e.ts`); the `site-routing` spec gains a delta for the new `/skills` route (all existing routes unchanged).

## Decisions

### D1 — Case-study, metadata, and skill-usage fields as optional additions to `Project`

Extend the `Project` interface with optional fields, keeping existing required fields untouched:

- `problem: string` — the problem the project solves
- `role: string` — the author's role and responsibilities
- `stackRationale: { technology: string; rationale: string }[]` — why each key technology was chosen
- `architecture: { description: string; diagram?: string }` — system description plus optional diagram image path
- `challenges: { title: string; description: string; solution: string }[]` — hard problems and how they were solved
- `outcomes: string[]` — results, metrics, lessons quantified where possible
- `improvements: string[]` — what the author would do differently
- `demoVideoUrl?: string` — YouTube URL for a demo walkthrough
- `featured?: boolean` — marks the list-page hero project
- `duration: string` — e.g. "3 months" (D9)
- `teamSize: string` — e.g. "Solo" or "2 developers" (D9)
- `projectType: string` — e.g. "Solo project", "Collaborative", "Open source" (D9)
- `keyResults: string[]` — 1–2 quantified results surfaced above the fold (D11)
- `skillUsage: { skillId: string; usedFor: string }[]` — per-project usage notes referencing skills in the shared dataset (D7)

Rationale: optional fields let content be authored incrementally per project without breaking the build; a completeness check (tasks group 8) enforces that all four projects end up fully populated. The field shapes are deliberately flat JSON — they map directly onto the future admin-managed `projects-content` schema in `add-go-backend-api`, so the eventual API migration is a data-source swap, not a reshape.

### D2 — Data-driven section components, conditionally rendered

New presentational components under `src/components/caseStudy/` (e.g. `CaseStudySection`, `StackRationaleList`, `ChallengeList`, `OutcomeList`, `ArchitectureSection`, `DemoVideoEmbed`, `SkillsSection`), composed in `portfolioProjectDetailPage.tsx` from the project data. Each section renders only when its data is present (non-empty). No per-project JSX anywhere — adding a project entry with complete fields must render a full case study with zero component changes.

The existing `IndividualProjectBackground` paragraph and static previews stay; case-study sections are added alongside them, ordered: problem → role → stack rationale → architecture → challenges → outcomes → improvements → skills → demo video. Metadata (D9) and key results (D11) render in the existing sidebar overview component.

### D3 — Media handling

- Architecture diagrams: single image per project, stored in `public/images/architecture/` (e.g. `movies-app.png`), referenced by path in the data. Authored with draw.io or Excalidraw, exported as PNG.
- Demo videos: YouTube links embedded via `youtube-nocookie.com` iframe with `loading="lazy"`. Section hidden entirely when `demoVideoUrl` is absent. Videos can be unlisted; 30–60 seconds is the target length. Minimum: the featured project gets a video.

### D4 — List page: featured hero + client-side filters

- Featured hero: exactly one project carries `featured: true` in the data; the list page renders it as a hero above the list. If no project is flagged, no hero renders (graceful).
- Filters: technology and category chips derived from the data itself (union of all projects' `technologies` / `categories`). Selection state is local React state — no URL params, no persistence. Semantics: OR within a dimension (any selected technology matches), AND across dimensions (must match both a selected technology and a selected category when both are active). Deactivating all chips restores the full list.

### D5 — Backend, routing, and cross-change alignment

- Field names and shapes in D1/D7 are chosen to slot into the future `projects-content` and `cv-content` API schemas without renaming; when `add-go-backend-api` lands, `src/data/projects.ts` and the skills dataset wrapper become API clients and components don't change.
- Index-based routes (`/portfolio/:id`) stay as-is; `/skills` is added to `src/routes.ts` and the header nav, with a `site-routing` spec delta in this change.
- Cross-change: `add-jd-suitability-experiment`'s corpus builder consumes the shared skills dataset (D7) for skills and project entries instead of re-extracting them from repo content — its design D11 and tasks 3.2–3.3 are revised accordingly. This avoids the dual-source drift its own design rejected.
- Path note: if the in-flight `add-go-backend-api` change restructures the repo into `frontend/` + `backend/` before this change is applied, prefix frontend paths (`src/` → `frontend/src/`, `public/` → `frontend/public/`, `e2e/` → `frontend/e2e/`) at apply time.

### D6 — Content authoring approach

Each project gets a dedicated authoring task (group 7), plus a dedicated task for the skills dataset. Case-study copy is written by the author (human voice, specific numbers where real); diagrams are authored as part of the same task. Content must be honest — outcomes, improvements, and key results reflect what actually happened, not marketing copy. Skills are presented as years of experience plus project evidence references, with no self-assessed proficiency levels, so the matrix reads as evidence, not inflation. This content is the raw material for the future "how this site is built" page and blog posts.

### D7 — Shared skills dataset: single source of truth

New `src/data/skillsData.json` (exposed via a typed wrapper like `src/data/projects.ts`), with a `Skill` interface in `src/types.ts`:

- `id: string` — stable slug (e.g. "react", "go")
- `name: string` — display name
- `category: string` — e.g. "Frontend", "Backend", "DevOps", "Testing"
- `years: number` — years of hands-on experience
- `projectIndices: number[]` — evidence references to projects in the projects data

Projects reference skills via `skillUsage[].skillId` (D1); skills reference projects via `projectIndices` — cross-links in both directions, both derived from data. The per-project skills section joins `skillUsage` with the dataset on `skillId`, rendering name + years + the per-project `usedFor` note. Years live only in this file — never duplicated in project data — so the site and the ML corpus builder read the same numbers. An automated check (group 8) validates that every `skillId` resolves and every skill has at least one project evidence reference.

### D8 — `/skills` page

New `src/pages/skillsPage.tsx`, registered in `src/routes.ts` with a header nav link. Renders the skills matrix grouped by category: each skill row shows name, years of experience, and links to its evidence projects (`/portfolio/:index`). Fully data-driven from the shared dataset — adding a skill or project updates the page with no code changes. Styling follows the existing SCSS patterns.

### D9 — Project metadata

`duration`, `teamSize`, `projectType` (D1) render in the detail-page sidebar overview, extending the existing `IndividualProjectOverview` component. Answers standard recruiter questions (how long, alone or with others, what kind of engagement) without a separate page.

### D10 — Social preview metadata without new dependencies

A small dependency-free `usePageMeta` hook (a `useEffect` that sets `document.title` and meta tags: `description`, `og:title`, `og:description`, `og:image`, `twitter:card`) wired into every route. Base title/description/OG tags live in `public/index.html` so non-JS crawlers and the home route are covered; the hook refines them per route client-side (major platforms' crawlers — LinkedIn, Slack, Twitter — execute JS). OG images require absolute URLs, so tags reference the production origin (`https://johndennehy.ie/...`): a site-wide `public/og-image.png` by default, and each project's banner image on its detail page. Caveat recorded: crawlers that don't execute JS see only the base tags.

### D11 — Key results above the fold

`keyResults: string[]` (D1) — 1–2 quantified outcomes per project — renders at the top of the detail-page sidebar overview, so a skimming recruiter sees proof without scrolling to the outcomes section at the bottom of the case study. Included in the completeness check (group 8). Quantified means real numbers where they exist (users, performance gains, coverage); honest qualitative results where they don't.

### D12 — Availability signal from a single editable source

New `src/data/siteConfig.ts` holding `openToWork: boolean`, `location: string`, `remotePreference: string`, and optional `noticePeriod: string` — the single place to update when status changes. Rendered as a short availability line on the contact page (always, stating current status) and as a compact header badge on every page when `openToWork` is true (hidden otherwise). Keeps the signal consistent everywhere and trivial to keep current.

## Alternatives considered

- **Required fields from day one**: rejected — would block the build on partial content; optional + completeness check gives the same end state with incremental authoring.
- **MDX/markdown case studies**: rejected — keeps content out of the data model, which would complicate the future admin-API migration.
- **URL-driven filter state**: rejected for now — adds routing complexity; local state is sufficient for four projects and can be revisited when the catalog grows.
- **Self-assessed proficiency levels** (e.g. Expert / Proficient / Familiar): rejected at review — self-ranked levels read as inflation; skills are presented as years of experience plus project evidence instead.
- **Per-project years duplication** (each project restating years of experience): rejected — dual source of truth that drifts; years live once in the shared dataset (D7).
- **Separate skills data for the ML experiment**: rejected — the ML change's own design rejected dual-source copies; its corpus builder consumes the shared dataset instead.
- **react-helmet-async for meta tags**: rejected — a new dependency for what a ~20-line hook does; the hook approach keeps the dependency count at zero.
- **Testimonials**: deferred — only worth including if genuine quotes from real people exist; not folded into this change.
