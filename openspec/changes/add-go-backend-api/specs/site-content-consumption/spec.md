# Spec Delta

## Purpose

Defines how the public site consumes the API at runtime: data fetching, contact submission, and failure behavior.

## ADDED Requirements

### Requirement: Projects rendered from the API
The portfolio listing and project detail pages SHALL render projects fetched from the projects API, resolving details by slug.

#### Scenario: Portfolio page load
- **WHEN** a visitor opens the portfolio page
- **THEN** the projects shown come from the projects API, not bundled data

#### Scenario: Detail by slug
- **WHEN** a visitor opens a project detail URL containing a project's slug
- **THEN** the page shows that project's API content

### Requirement: Blog pages served from the API
The site SHALL provide public blog listing and post pages that render published content from the blog API, rendering markdown bodies as formatted content.

#### Scenario: Blog listing
- **WHEN** a visitor opens the blog page
- **THEN** published posts from the API are listed

#### Scenario: Blog detail
- **WHEN** a visitor opens a published post's URL
- **THEN** the post's markdown body is rendered as formatted content

### Requirement: About section served from the API
The about/CV section of the site SHALL render the structured CV document fetched from the CV API.

#### Scenario: About section load
- **WHEN** a visitor opens a page containing the about section
- **THEN** the CV content shown comes from the CV API

### Requirement: Contact form submits to the API
The contact form SHALL submit to the contact API endpoint and give the submitter feedback in both outcomes.

#### Scenario: Successful send
- **WHEN** a visitor submits a valid contact form
- **THEN** the form posts to the API and shows a success message

#### Scenario: Failed send
- **WHEN** the submission fails validation or the API is unreachable
- **THEN** the form shows an error message and does not silently drop the input

### Requirement: Defined loading and error states
Pages consuming the API SHALL show a distinct loading state while fetching and an error state when a request fails, without crashing.

#### Scenario: API down
- **WHEN** a content page fetch fails
- **THEN** the page shows an error state and remains usable

#### Scenario: Fetch in flight
- **WHEN** a fetch is in flight
- **THEN** the page shows a loading state rather than empty content

### Requirement: No secrets in the frontend
The frontend SHALL communicate with the API using only its public base URL and public endpoints, with no third-party tokens or admin credentials embedded in the bundle.

#### Scenario: Bundle inspection
- **WHEN** the built frontend bundle is inspected
- **THEN** it contains no third-party API tokens or admin credentials
