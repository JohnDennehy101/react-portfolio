# Tasks

## 1. Monorepo restructure

- [ ] 1.1 Move the frontend into `frontend/` with `git mv` (src, public, package.json, lockfile, config files stay together) and verify `npm run build` succeeds from the new location
- [ ] 1.2 Scaffold `backend/` as a Go module (go.mod, `cmd/server`, `cmd/create-admin`, `internal/{config,db,httpapi,auth,content,integrations,mail}`) and verify `go build ./...` and `go vet ./...` pass

## 2. API platform runtime

- [ ] 2.1 Implement env-based config loading with fail-fast startup and the `GET /api/v1/health` endpoint; verify a startup test fails when a required env var is missing and succeeds when set
- [ ] 2.2 Implement the middleware chain (logging, panic recovery) and the JSON error contract helper; verify handler tests see the documented error shape for 404 and panic paths
- [ ] 2.3 Implement strict CORS middleware (exact-match configured origins, preflight handling, `Vary: Origin`); verify tests pass for allowed and disallowed origins
- [ ] 2.4 Implement per-IP rate limiting on public endpoints (configurable limits, tighter on contact); verify a test gets 429 with the error contract past the limit

## 3. Database

- [ ] 3.1 Set up SQLite access (modernc.org/sqlite, WAL, busy timeout) and embedded migrations (golang-migrate) applied at startup; verify a migration test runs against a temp database file
- [ ] 3.2 Write the schema migrations (admins, refresh_tokens, projects, posts, cv, contact_messages, integration_settings) and verify the migration test applies them cleanly and idempotently

## 4. Admin auth

- [ ] 4.1 Implement `create-admin` CLI (bcrypt hash, refuses when an admin exists); verify CLI tests cover create and refusal
- [ ] 4.2 Implement `POST /api/v1/auth/login` (15-minute JWT access token, opaque hashed refresh token persisted); verify handler tests cover valid and invalid credentials (generic 401)
- [ ] 4.3 Implement bearer auth middleware and `POST /api/v1/auth/refresh` with single-use rotation; verify tests cover 401 for missing/expired tokens, successful rotation, and replay rejection
- [ ] 4.4 Implement the authenticated password-change endpoint that clears all refresh tokens; verify tests cover the flow end to end

## 5. Projects content

- [ ] 5.1 Implement the projects repository and public `GET /api/v1/projects` and `GET /api/v1/projects/{slug}` (ordered listing, 404 on unknown slug); verify handler tests pass against a seeded temp database
- [ ] 5.2 Implement admin project CRUD endpoints with field validation, unique-slug checks, and persisted display order; verify handler tests cover 201/200/204, 400 validation, 401 unauthenticated, and reordering
- [ ] 5.3 Implement `import-projects` command seeding from the former `projectsData.json` with generated slugs; verify running it against a temp database produces the expected rows and order

## 6. Blog content

- [ ] 6.1 Implement posts repository and public `GET /api/v1/blog/posts` (published only, newest first) and `GET /api/v1/blog/posts/{slug}` (404 for drafts); verify handler tests cover draft exclusion and detail
- [ ] 6.2 Implement admin post CRUD with drafts, publish/unpublish, and validation (title/unique slug/body); verify handler tests cover the publish lifecycle and 400/401 paths

## 7. CV content

- [ ] 7.1 Implement the CV document store with public `GET /api/v1/cv` and authenticated `PUT /api/v1/cv` with structural validation of the section model; verify tests cover read, valid update, invalid structure, and 401

## 8. Contact messages

- [ ] 8.1 Implement public `POST /api/v1/contact` with validation (name, email format, message bounds) under the contact rate limit; verify handler tests cover 201, 400 field errors, and 429
- [ ] 8.2 Implement the SMTP notifier (async, failure-isolated, notification to the configured address) with the mail client behind an interface; verify a unit test with a fake client records the notification and a failure test still returns 201
- [ ] 8.3 Implement the admin inbox endpoints (list newest-first with read state, mark read, delete); verify handler tests cover list, state change, delete, and 401

## 9. Integrations

- [ ] 9.1 Define the provider interface (status, fetch) and the in-memory TTL response cache; verify a cache unit test shows one upstream call for a burst within the TTL
- [ ] 9.2 Implement the GitHub provider (PAT from env, activity feed, contribution stats, normalized shapes) with stubbed upstream HTTP; verify provider tests pass for both endpoints and an upstream failure
- [ ] 9.3 Implement the Spotify provider (app credentials from env, admin connect redirect, callback token exchange, server-side refresh, stored refresh token); verify provider tests with stubbed HTTP cover connect, fetch, and token refresh
- [ ] 9.4 Implement the public integration endpoints and the admin status endpoint with not-configured and 502 third-party-failure responses; verify handler tests cover both failure modes and the connected status report
- [ ] 9.5 Verify no integration response includes tokens or secrets via a test asserting on serialized response bodies

## 10. Frontend public consumption

- [ ] 10.1 Add the API client module (single base-URL constant from `REACT_APP_API_BASE_URL`, JSON error mapping) and verify a client unit test maps a sample error response to the documented shape
- [ ] 10.2 Convert the portfolio and project-detail pages to fetch projects from the API and switch the detail route to `/portfolio/:slug`; verify component tests render fetched data and handle loading/error states
- [ ] 10.3 Add blog listing and post pages rendering markdown via react-markdown; verify component tests cover both pages with mocked API responses
- [ ] 10.4 Convert the about/CV section to render the CV document from the API; verify a component test renders fetched sections
- [ ] 10.5 Rewire the contact form to `POST /api/v1/contact` with success and error feedback; verify component tests cover both outcomes and no silent input loss
- [ ] 10.6 Remove the Netlify hidden form markup and update `public/index.html`; verify the built page no longer contains the form-name fields and the site still builds

## 11. Admin UI

- [ ] 11.1 Implement the login screen, auth context (access token in memory, refresh persisted), route guard, and 401-refresh-retry behavior; verify component tests cover login, failed login, redirect when unauthenticated, and logout on failed refresh
- [ ] 11.2 Implement project management screens (list, create, edit, delete, reorder); verify component tests exercise each action through mocked API calls
- [ ] 11.3 Implement blog management screens (list, create, edit, publish, unpublish); verify component tests cover the publish lifecycle
- [ ] 11.4 Implement the CV editor screen for the structured sections; verify a component test edits and saves sections through the mocked API
- [ ] 11.5 Implement the contact inbox screen (list, open/mark read, delete); verify component tests cover reading and state updates
- [ ] 11.6 Implement the integration status screen including the Spotify connect flow launch; verify component tests render connected/disconnected states

## 12. Integration verification and documentation

- [ ] 12.1 Run the backend and frontend together locally and verify: seeded projects render on the site, contact submission stores a message and sends the notification, admin login works end to end, and the Spotify/GitHub not-configured states degrade gracefully
- [ ] 12.2 Build the production frontend bundle and verify it contains no third-party tokens or admin credentials, only the public API base URL
- [ ] 12.3 Write `backend/README.md` and `.env.example` covering run commands, the env-var reference, `create-admin` and `import-projects` usage, and deploy notes; verify the documented commands run as written

## Workflow follow-up

- Reconcile path references with the pending `migrate-cra-to-vite-react-19` change at its apply time (or adjust this change's frontend paths if that one applied first).
- Archive the change after review, then open the follow-up change for the job-description-vs-CV suitability scoring.
