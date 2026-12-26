# Proposal

## Why

The portfolio is a static frontend: project content is hardcoded in `src/data/projectsData.json`, the contact form submits nowhere, and planned third-party-backed features (Spotify, GitHub activity) cannot ship without exposing API tokens in the browser. A Go backend API with SQLite creates the full-stack foundation: managed content, working contact intake, and server-held third-party credentials — the target state recorded in the project's OpenSpec context.

## What Changes

- **BREAKING** (repo layout): Restructure into a monorepo. The existing frontend moves to `frontend/`; a new Go module serves the API from `backend/`.
- New Go HTTP API (`backend/`): public read endpoints for projects, blog posts, and CV content; admin CRUD behind authentication; contact-message intake with email notification; Spotify and GitHub proxy endpoints whose credentials never leave the server.
- SQLite as the datastore, with embedded migrations and a repository layer, chosen over Postgres because write volume is minimal (single author) and it removes an operational dependency. A later Postgres swap stays cheap behind the repository interfaces.
- Admin authentication: JWT access + refresh tokens, bcrypt password hashing, and a `create-admin` CLI subcommand for the one-time admin bootstrap.
- Public endpoints that must serve anonymous site visitors (content reads, contact submit, integration widgets) are protected by CORS restricted to the configured frontend origin plus per-IP rate limiting, instead of login.
- Full admin UI in the React app: login screen, editors for projects / blog / CV, contact inbox, and integration status views.
- Frontend consumes the API at runtime: portfolio and project-detail pages (routes move from array index to stable slug), new public blog listing and post pages, CV-driven about section, and the contact form posting to the API (replacing the Netlify form markup).
- Existing `projectsData.json` content is imported into SQLite as the initial dataset.
- **Out of scope**: the fine-tuned job-description-vs-CV suitability scoring (follow-up change; the integration architecture here is designed to extend to it), hosting provider decisions, and the CRA→Vite/TS migration (independent, in-flight change; this change applies cleanly against the current CRA tree, before or after that one, modulo path-prefix adjustments noted in Impact).

## Capabilities

### New Capabilities

- `api-platform`: HTTP server runtime behavior — versioned `/api/v1` route prefix, uniform JSON error contract, health endpoint, CORS for the configured frontend origins, per-IP rate limiting on public endpoints, and environment-based configuration.
- `admin-auth`: Authentication and authorization for admin operations — login, JWT access/refresh issue and rotation, rejection of unauthenticated admin calls, and the `create-admin` CLI bootstrap.
- `projects-content`: Serving and managing portfolio projects — public list and detail by slug, admin CRUD, ordered listing.
- `blog-content`: Blog posts — public listing/detail of published posts (markdown bodies), admin CRUD including drafts.
- `cv-content`: Structured CV — public read, admin editing.
- `contact-messages`: Contact form intake — public POST with validation and abuse protection, email notification to the admin, admin inbox listing and reading.
- `third-party-integrations`: Spotify and GitHub content proxying — credentials held server-side only, cached public widget endpoints (CORS + rate-limited), admin-authenticated detail views, and graceful behavior when a third party is unreachable or credentials are missing.
- `site-content-consumption`: The public site fetches projects, blog, and CV content from the API at runtime and submits the contact form to it, with defined loading/error behavior and no secrets in the browser bundle.
- `admin-ui`: The authenticated admin section of the React app — login flow, content management screens, contact inbox, integration views, and token lifecycle handling.

### Modified Capabilities

(none — `openspec/specs/` is empty; this change establishes the first main specs)

## Impact

- **Repo structure**: frontend moves to `frontend/` (paths change from `src/...` to `frontend/src/...`); the pending `migrate-cra-to-vite-react-19` change's tasks reference root-level paths — whichever change applies first, the other's file paths adjust at apply time. No spec-level conflict: that change's capabilities concern build tooling, routing, testing, and type safety; this change's concern API behavior and data flow.
- **Frontend** (`frontend/`): new API client, runtime data fetching replacing `projectsData.json` imports, route change `/portfolio/:id` (index) → `/portfolio/:slug`, new blog routes, `/admin` section with route guards, contact form rewiring (Netlify hidden inputs removed). CRA toolchain untouched (migration is independent).
- **Backend** (`backend/`): new Go service; notable dependencies: `modernc.org/sqlite` (pure Go, CGO-free), `golang-jwt/jwt/v5`, `golang.org/x/crypto` (bcrypt), `golang.org/x/time/rate`, embedded SQL migrations.
- **Configuration**: environment variables for listen address, frontend origin(s) (CORS), JWT secret, SQLite path, SMTP settings, admin notification email, GitHub token, Spotify app credentials.
- **Data**: SQLite database file; existing projects data imported once at setup.
- **Deployment**: frontend remains on Netlify; the API is expected to run on a separate host, so CORS and cross-origin behavior are first-class in the design. No hosting decision is baked into the specs.
