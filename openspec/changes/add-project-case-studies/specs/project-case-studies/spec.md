# Spec Delta

## Purpose

Defines how portfolio projects are presented as evidence of engineering depth: structured case-study sections on project detail pages, per-project skills evidence and metadata, data-driven rendering that future admin-managed content can reuse, architecture and demo media driven by data, and list-page browsing features (featured hero, filters).

## ADDED Requirements

### Requirement: Project detail pages present the full case-study field set
Every project's detail page MUST render case-study sections for problem, role, stack rationale, architecture (description and diagram), challenges with solutions, outcomes, and improvements, sourced from the project data. All projects in the projects data MUST have complete case-study content.

#### Scenario: Case-study sections render
- **WHEN** a visitor opens a project detail page whose data includes case-study fields
- **THEN** each populated case-study section renders with its content

#### Scenario: All projects have complete case studies
- **WHEN** the case-study content is complete
- **THEN** every project in the projects data has non-empty problem, role, stack rationale, architecture, challenges, outcomes, improvements, and key results content, enforced by an automated check

### Requirement: Project detail pages surface key results above the fold
Each project's detail page MUST render one to two quantified key results in the overview sidebar, sourced from the project data, so a skimming visitor sees evidence without scrolling.

#### Scenario: Key results render in sidebar
- **WHEN** a visitor opens a project detail page
- **THEN** the project's key results display in the overview sidebar above the case-study sections

### Requirement: Project detail pages present per-project skills evidence
Each project's detail page MUST render a skills section listing the skills used in that project, each with its years of experience from the shared skills dataset and a note on what it was used for in that project.

#### Scenario: Skills section renders
- **WHEN** a visitor opens a project detail page whose data includes skill usage entries
- **THEN** each skill renders with its years of experience and its per-project usage note

### Requirement: Project detail pages present project metadata
Each project's detail page MUST render duration, team size, and project type in the overview sidebar, sourced from the project data.

#### Scenario: Metadata renders in sidebar
- **WHEN** a visitor opens a project detail page
- **THEN** duration, team size, and project type display in the overview sidebar

### Requirement: Case-study rendering is data-driven
Case-study sections MUST render from the project data model with no per-project hardcoded JSX, so content managed later through an admin API renders without component changes.

#### Scenario: New project renders without code changes
- **WHEN** a project entry with complete case-study fields is added to the projects data
- **THEN** its detail page renders the full case study with no component or page code changes

### Requirement: Architecture and demo media render from data
Each project's architecture diagram MUST render from an image path in the project data, and a demo video MUST embed when the project data includes a video URL (privacy-enhanced, lazy-loaded) and be absent otherwise.

#### Scenario: Diagram renders from data
- **WHEN** a project detail page renders and the project data includes an architecture diagram path
- **THEN** the diagram image displays within the architecture section

#### Scenario: Demo video embeds when present
- **WHEN** a project data entry includes a demo video URL
- **THEN** the detail page embeds the video lazily via a privacy-enhanced player

#### Scenario: No video URL means no video section
- **WHEN** a project data entry has no demo video URL
- **THEN** no demo video section renders for that project

### Requirement: The portfolio list page offers a featured hero and filters
The portfolio list page MUST render a featured-project hero driven by a data flag, and MUST provide technology and category filter chips that narrow the listed projects client-side, with the default view listing all projects.

#### Scenario: Featured hero renders
- **WHEN** a visitor loads the portfolio list page and the projects data marks a project as featured
- **THEN** the featured project renders as a hero above the project list

#### Scenario: Filters narrow the list
- **WHEN** a visitor activates technology or category filter chips
- **THEN** only projects matching the active filters remain listed, and deactivating all filters restores the full list

### Requirement: Existing project behavior is preserved
Live and code links, device-specific images, previous/next project navigation, and the unknown-id fallback MUST keep working after the redesign.

#### Scenario: Existing smoke suite passes
- **WHEN** the end-to-end smoke suite runs against the redesigned pages
- **THEN** its existing assertions (home content, navigation to portfolio, project detail, and contact) still pass
