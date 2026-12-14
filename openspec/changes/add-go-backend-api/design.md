# Design

## Context

The repo is currently a CRA frontend at the root (React 17, JavaScript, SCSS) with project content hardcoded in `src/data/projectsData.json` (11 fields per project, identified by array index in the URL) and a non-functional Netlify contact form. A pending change (`migrate-cra-to-vite-react-19`) migrates the toolchain; this change is independent of it and applies cleanly against the current CRA tree. The target state (project OpenSpec context, AGENTS.md roadmap item 2) is a full-stack monorepo with a Go backend API. The frontend stays on Netlify; the API runs on a separate host, so CORS and cross-origin auth are first-class concerns.

## Goals / Non-Goals

**Goals:**

- A single Go service that serves all content, admin, and integration endpoints, configured entirely through environment variables, deployable anywhere a static binary runs.
- Third-party credentials (Spotify, GitHub, SMTP, JWT secret) never leaving the server.
- A repo layout (`frontend/` + `backend/`) that survives the pending toolchain migration and future services (e.g. the deferred job-fit scoring change) without another restructure.

**Non-Goals:**

- No hosting provider decision; specs and design stay deployment-agnostic.
- No Postgres, no ORM, no microservice split, no reverse proxy tier.
- No public user accounts, no password reset flows (single admin, CLI-bootstrapped).
- No fine-tuned job-fit model (follow-up change; the integration package layout is chosen so it extends to one).

## Decisions

### 1. Monorepo layout: `frontend/` + `backend/` Go module

Frontend files move to `frontend/` (Netlify root directory setting updates accordingly); the Go module lives at `backend/` (module path `github.com/JohnDennehy101/react-portfolio/backend`). Go workspace file not needed — a single module suffices.

Alternative: keep frontend at root and add `server/`. Rejected: the project context and migration proposal already anticipate a full-stack monorepo; doing it now avoids a second churn.

Apply-order note: `migrate-cra-to-vite-react-19` references root-level paths (`src/...`, `public/index.html`). Whichever change applies first wins on paths; the other's task list adjusts prefixes (`src/` → `frontend/src/`) at apply time. No spec-level conflict.

### 2. HTTP stack: Go stdlib `net/http` (Go 1.22+) with a small middleware chain

Method-pattern routing via `http.ServeMux` (`mux.HandleFunc("GET /api/v1/projects/{slug}", ...)`). Middleware chain for request logging, panic recovery, CORS, rate limiting, and bearer-token auth.

Alternative: chi/gin/echo. Rejected: the endpoint surface is small and stable; stdlib keeps the dependency graph minimal and upgrade paths boring. Revisit if middleware needs grow (e.g. request tracing).

### 3. Datastore: SQLite via `modernc.org/sqlite`, `database/sql`, WAL mode

Pure-Go driver, no CGO, so `go build` cross-compiles trivially for any host. Repository interfaces (`ProjectsRepository`, `PostsRepository`, ...) wrap all SQL so a later Postgres swap is a package-level change.

Alternatives: `mattn/go-sqlite3` (CGO — cross-compilation friction, no benefit here), Postgres (another running service for a single-author write volume; rejected per decision to keep SQLite, with the repository layer as the escape hatch).

Schema embedded as sequential SQL files in `backend/internal/db/migrations`, applied at startup by `golang-migrate`'s embedded-FS source. Single-writer traffic (admin only) means WAL mode + busy timeout is sufficient.

### 4. Auth: short-lived JWT access tokens + opaque, rotating, DB-stored refresh tokens

- Access token: JWT (HS256, `golang-jwt/jwt/v5`), 15-minute TTL, claims `sub`, `exp`. Bearer in `Authorization` header.
- Refresh token: opaque 256-bit random string, stored **hashed** (SHA-256) in SQLite, single-use. `POST /api/v1/auth/refresh` rotates: new pair issued, old refresh row deleted. Password change deletes all refresh rows.
- Passwords: bcrypt (`golang.org/x/crypto/bcrypt`), cost 10+.
- Bootstrap: `backend/cmd/create-admin` writes the account; refuses if one exists.

Alternative: HttpOnly cookie sessions. Rejected: frontend (Netlify) and API are on different hosts, so cookies need `SameSite=None` + CSRF protection; bearer tokens sidestep cross-site cookie mechanics at the cost of the refresh-token storage trade-off below.

### 5. Public endpoint protection: strict CORS + per-IP rate limiting

Public reads, contact POST, and integration widgets are anonymous. Protection is layered: CORS middleware reflects only configured origins (`FRONTEND_ORIGINS`, exact-match, `Vary: Origin`); a per-IP token bucket (`golang.org/x/time/rate`, in-memory) caps public endpoints, tighter on `POST /api/v1/contact`. Behind a proxy, `TRUSTED_PROXIES` gates `X-Forwarded-For` parsing; without it, the remote address is used directly.

This is deliberate abuse-throttling, not secrecy: these endpoints are reachable by any HTTP client; CORS only constrains browsers. The real protections for third-party quotas are server-side caching and rate limits.

### 6. Integrations: provider packages behind one interface, in-memory TTL cache

`backend/internal/integrations/{spotify,github}` each implement a common shape: config status (configured/connected), fetch methods, and normalized response structs. Responses cached in-memory per endpoint (TTL from env, default 60s). GitHub uses a PAT from env (`GITHUB_TOKEN`). Spotify needs user authorization: admin-authenticated `GET /api/v1/admin/integrations/spotify/connect` 302s to Spotify's authorize page (scopes: `user-read-currently-playing`, `user-top-read`, `playlist-read-private`); the registered callback exchanges the code and stores the refresh token in SQLite. Access tokens are refreshed server-side on demand.

The provider interface + per-provider package is the extension point for the deferred job-fit scoring service: it is a provider with credentials, status, and public/admin endpoints, nothing more.

### 7. Email: `net/smtp` with STARTTLS, failure-isolated

On accepted contact submissions, the handler sends a notification to `CONTACT_NOTIFY_EMAIL` via `SMTP_*` env config, asynchronously (goroutine with a bounded queue). Mail failure logs and does not affect the 201. No mail library; the message is a plain MIME text email.

### 8. Frontend: CRA-compatible client, slug-based routes, markdown rendering

- API base URL: `REACT_APP_API_BASE_URL` (CRA convention). If the Vite migration applies first, the same variable becomes `VITE_API_BASE_URL` — noted in tasks; the client module reads it from a single constant.
- `src/api/` client module: fetch wrapper with JSON error mapping; used by both public pages and admin.
- Projects: detail route moves `/portfolio/:id` (index) → `/portfolio/:slug`; the admin sets slugs at import. Existing index-based URLs break — accepted; the site is pre-production personal content (flagged in Risks).
- Blog: `react-markdown` renders post bodies; new routes `/blog` and `/blog/:slug`.
- Admin area: `/admin` routes with a route-guard component; access token held in memory (module state), refresh token in `localStorage`; fetch wrapper retries once through refresh on 401, then logs out.
- Existing SCSS and component structure are untouched; admin screens add their own SCSS following the same conventions.

### 9. Error contract and validation

All errors: `{"error": {"code": "<stable-code>", "message": "<human text>"}}`. Validation errors carry field-level details in `error.details`. Handlers decode into structs, validate explicitly (stdlib, small helper) — no validation framework.

## Risks / Trade-offs

- [Refresh token in localStorage is XSS-exfiltratable] → short access TTL, single-use rotation limits replay, admin-only surface, no third-party scripts on the site. Acceptable for a single-admin portfolio; revisit if threat model changes.
- [SQLite single-writer lock under concurrent writes] → WAL mode + busy timeout; only the admin writes. Non-issue at this scale; repository layer keeps the Postgres swap cheap.
- [Index-based project URLs break when switching to slugs] → personal portfolio, low SEO/history exposure; slugs are required for stable admin-managed URLs. Accepted breaking change, called out in the proposal.
- [Spotify refresh token can be revoked by Spotify (password change, app settings)] → connection status endpoint + admin UI surfaces "disconnected" state and re-connect flow; public endpoints degrade to "not configured" responses, never 500s.
- [In-memory rate limit + integration cache are per-instance] → fine while the API is a single instance; a second replica would need shared state. Documented as a known scaling boundary.
- [Repo restructure + pending migration change touch the same files] → apply-order rule in Decision 1; path adjustments are mechanical.

## Migration Plan

1. Restructure: `git mv` frontend into `frontend/`; update Netlify build base directory; verify the site builds and deploys unchanged.
2. Backend builds and runs independently against a fresh SQLite file; `create-admin` + a one-time `import-projects` command seeds projects from `projectsData.json` (generating slugs).
3. Deploy the API to its host with env config; smoke-test health, public reads, login, and one write.
4. Frontwork: point `REACT_APP_API_BASE_URL` at the API, wire the four consumption surfaces + admin UI, remove the Netlify form markup.
5. Rollback: the API is additive until step 4; at any point the frontend can revert to bundled data by reverting the frontend commits, and the API can be stopped without affecting the static site.

## Open Questions

- Contact-form spam posture beyond rate limiting (honeypot field, captcha) — deferrable; the public POST contract in `contact-messages` does not change if one is added later.
- Integration cache TTL values (default 60s) — tune at deployment.
- Which GitHub PAT scopes are needed for contribution stats (read-only public + `read:user`) — resolve during Spotify/GitHub provider implementation.
