# build-system Specification

## Purpose

Defines how the site is served in development, built for production, and deployed — so the tooling migration delivers a working, deployable site with unchanged developer commands.

## Requirements

### Requirement: Development server serves the site with hot reload
The `npm start` command MUST start a local development server that serves the site at a localhost URL, rebuilds and hot-reloads affected content when a source file is edited, and compiles SCSS into working CSS.

#### Scenario: Dev server startup
- **WHEN** a developer runs `npm start`
- **THEN** the command completes without errors, prints the local URL, and that URL renders the home page with styles applied

#### Scenario: Hot reload on edit
- **WHEN** a developer edits any component or SCSS file while the dev server is running
- **THEN** the browser reflects the change without a manual full page reload and without the dev server crashing

#### Scenario: Entry HTML references resolve
- **WHEN** the served HTML page is loaded
- **THEN** the favicon, manifest, and app entry script all resolve with no 404 responses in the browser network tab

### Requirement: Production build produces a static deployable bundle
The `npm run build` command MUST produce a static bundle of HTML, JavaScript, and CSS in a single output directory, using hashed asset filenames, without errors.

#### Scenario: Clean build
- **WHEN** a developer runs `npm run build` from a clean checkout after `npm install`
- **THEN** the command exits with code 0 and the output directory contains an `index.html`, at least one JavaScript bundle, and at least one CSS file

#### Scenario: Build output references resolve
- **WHEN** the built `index.html` is opened via a static server that serves the output directory
- **THEN** all script and stylesheet references in the HTML resolve and the home page renders

### Requirement: Client-side routing works on static hosting
Deep links and hard refreshes on any route MUST serve the app (SPA fallback), and static assets outside the bundle (robots.txt, favicon, manifest, images) MUST be copied into the build output at their original relative paths.

#### Scenario: Deep link on static host
- **WHEN** a visitor opens `/portfolio` or `/portfolio/<any-project-id>` directly on the deployed static host
- **THEN** the app loads and the correct page renders, rather than a 404 page

#### Scenario: Public assets in build output
- **WHEN** the production build completes
- **THEN** `robots.txt`, the favicon, `manifest.json`, and the contents of the images directory appear in the build output, and the Netlify redirect rule (`/* -> /index.html 200`) is included

### Requirement: Deploy-time form markup is preserved
The hidden static HTML contact form (NetlifyForms `contact` form with `bot-field` honeypot) MUST remain in the served HTML with its field names (`name`, `email`, `message`) and honeypot unchanged, so the deployed contact form continues to be recognized by the static host's form processing.

#### Scenario: Hidden form present in served HTML
- **WHEN** the built `index.html` is inspected
- **THEN** it contains the hidden form named `contact` with a `bot-field` honeypot and inputs named `name`, `email`, and `message`, all invisible to visitors (hidden from display)

### Requirement: Source files use JSX-capable extensions
All files containing JSX MUST use an extension the build tool parses as JSX, and the build MUST fail loudly (not silently produce broken output) if a file containing JSX is misconfigured.

#### Scenario: JSX files build cleanly
- **WHEN** the project is built or the dev server starts
- **THEN** no JSX parse errors occur in any file under `src/`
