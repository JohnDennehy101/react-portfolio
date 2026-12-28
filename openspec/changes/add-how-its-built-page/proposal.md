# Proposal

## Why

The site now demonstrates serious engineering — a CI/CD pipeline with three deploy environments, Playwright gates, a data-driven content layer, and an ML evaluation experiment — but none of it is visible to a visitor. A recruiter sees a portfolio; they never see the pipeline, the testing strategy, or the reasoning behind the stack. A dedicated page makes the engineering itself part of the portfolio, and doubles as the seed for blog content.

## What Changes

- **New `/how-its-built` page** with a header nav link: six sections — architecture & stack, CI/CD & deploy environments, testing strategy, data layer & flow, the ML experiment, and a roadmap — telling the site's own engineering story end-to-end.
- **Structured content data**: a new `src/data/howItsBuiltData.json` holds the page's sections (title, body paragraphs, diagram references) so the page component is layout-only, consistent with the site's data-driven convention. Factual deploy-environment names and URLs come from `siteConfig.ts` (extended with an `environments` list) rather than being restated in prose.
- **Authored diagrams**: three images in `public/images/how-its-built/` — site architecture, CI/CD pipeline, and data flow — authored with the same draw.io/Excalidraw convention as the project diagrams and referenced from the content data.
- **Honest ML section**: the ML experiment section renders a status field (planned / in progress / complete) plus an optional link to the full report in the repo, so the page never overclaims — it reads "in progress" until the experiment lands.
- **Depends on**: `add-project-case-studies` for `siteConfig.ts` (the page extends it with environment URLs). The ML section links to `ml/REPORT.md` from `add-jd-suitability-experiment` when it exists; until then the status field carries the honesty. **Path note**: if `add-go-backend-api` lands first, frontend paths gain the `frontend/` prefix at apply time.
- **Out of scope**: a full blog platform (the page is a single authored page; blog posts remain repo markdown), admin-managed editing of this content (belongs to `add-go-backend-api`), auto-generated diagrams from code (diagrams are authored images, kept honest by review).

## Capabilities

### New Capabilities

- `how-its-built`: The public engineering-story page — data-driven sections documenting the site's architecture, CI/CD and deploy environments, testing strategy, data layer, ML experiment status, and roadmap, with authored diagrams and factual details drawn from shared site config.

### Modified Capabilities

- `site-routing`: the public route contract gains `/how-its-built`; all existing routes and behaviors are unchanged. (Delta written assuming the `/skills` and `/cv` deltas have been applied first.)

## Impact

- **Files**: new `src/pages/howItsBuiltPage.tsx` + SCSS, new `src/data/howItsBuiltData.json` + typed wrapper, `src/data/siteConfig.ts` (extended with `environments`), `src/routes.ts`, header nav, new `public/images/how-its-built/` (3 diagrams), `e2e/smoke.e2e.ts` (new assertions), a data completeness test, README/AGENTS.md.
- **Dependencies**: none new.
- **Systems**: none external. The ML report link points at the repo's GitHub URL.
- **Effort note**: the dominant cost is content authoring and the three diagrams, not code — same pattern as the case-studies change.
- **Risks**: content drifting out of date as the site evolves (mitigated by drawing factual details from `siteConfig`/data files and by the completeness test); overclaiming about unfinished work (mitigated by the ML status field and honest roadmap wording); diagram weight (mitigated by optimized exports, same as project diagrams).
