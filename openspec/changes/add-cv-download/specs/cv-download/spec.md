# Spec Delta

## Purpose

Defines the data-driven CV page, its print and PDF rendering pipeline, and the download entry points — with experience and education content maintained as structured data that the site and downstream consumers (the ML experiment's CV corpus) read from the same source.

## ADDED Requirements

### Requirement: The CV page renders from structured data
The `/cv` route MUST render a CV page containing work experience, education, skills, selected project highlights, and contact details, all sourced from the site's structured data files with no hardcoded CV content in page components.

#### Scenario: CV page renders complete content
- **WHEN** a visitor loads `/cv`
- **THEN** the page renders experience entries, education, skills, project highlights, and contact details from the structured data

#### Scenario: Content update propagates
- **WHEN** an entry in the structured experience or skills data changes
- **THEN** the CV page reflects the change on the next build with no component edits

### Requirement: Experience and education content has a single source
Work experience and education content MUST be maintained in one structured dataset. The CV page, the generated PDF, and downstream consumers such as the ML experiment's CV corpus MUST all read from this dataset, with no duplicated copies.

#### Scenario: Single source for site and consumers
- **WHEN** experience content is rendered on the CV page or consumed by the ML experiment's profile builder
- **THEN** it comes from the same shared dataset file

### Requirement: The CV page prints cleanly to A4
The CV page MUST render a print stylesheet that hides site chrome (header, footer, navigation, calls to action) and formats the content for A4 pages when printed.

#### Scenario: Print rendering hides site chrome
- **WHEN** a visitor prints the `/cv` page
- **THEN** the print output contains only CV content, formatted for A4, without header, footer, or navigation elements

### Requirement: A PDF of the CV is generated on every build
The build pipeline MUST generate a PDF rendering of the CV page and include it in the build output at a stable URL path, so the downloadable file always matches the current structured data.

#### Scenario: Build produces a fresh PDF
- **WHEN** the production build runs
- **THEN** a PDF of the current CV page content is present in the build output at its stable path

#### Scenario: Deployed PDF is downloadable
- **WHEN** a visitor activates a download link to the CV PDF on the deployed site
- **THEN** the browser downloads the PDF generated from the current data

### Requirement: Download entry points are visible
The site MUST provide a CV link in the header navigation (to the `/cv` page) and PDF download buttons on the home page and the contact page, all pointing at the CV page or its generated PDF.

#### Scenario: Header navigation includes CV
- **WHEN** a visitor loads any page
- **THEN** the header navigation contains a link to the CV page

#### Scenario: Download buttons on home and contact
- **WHEN** a visitor loads the home page or the contact page
- **THEN** a button linking to the generated CV PDF is visible
