# Spec Delta

## Purpose

Defines the site-wide signals that orient a recruiter in the first seconds of a visit: social preview metadata so shared links render informative cards, and a visible availability signal maintained from a single editable source.

## ADDED Requirements

### Requirement: Routes expose social preview metadata
Each route MUST set a page title and description, and Open Graph metadata (title, description, image) so links shared on social platforms render an informative preview card. Project detail pages MUST reference that project's imagery and title in their preview metadata.

#### Scenario: Shared link renders a preview card
- **WHEN** a link to a site route is shared on a social platform
- **THEN** the preview card shows the page's title, description, and image

#### Scenario: Project page shared with project imagery
- **WHEN** a project detail page link is shared
- **THEN** its preview metadata references that project's title and banner imagery

### Requirement: An availability signal is visible to visitors
The site MUST present the author's availability — open-to-work status, location, and remote preference — from a single editable source, rendered on the contact page and as a compact header indicator on every page.

#### Scenario: Availability renders from one source
- **WHEN** a visitor loads the contact page
- **THEN** the availability status, location, and remote preference render from the shared site configuration

#### Scenario: Header indicator on every page
- **WHEN** a visitor loads any page and the author is open to work
- **THEN** a compact availability indicator renders in the site header

#### Scenario: Not open to work hides the indicator
- **WHEN** the site configuration marks the author as not open to work
- **THEN** the header indicator is hidden and the contact page states the current status
