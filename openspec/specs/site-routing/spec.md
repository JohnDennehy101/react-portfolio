# site-routing Specification

## Purpose

Pins the public URL contract of the site so a router major-version upgrade cannot silently change which URLs render which pages, how unknown URLs behave, or scroll behavior after navigation.

## Requirements

### Requirement: Public routes render their pages
The site MUST expose exactly these routes: `/` (home), `/portfolio` (project list), `/portfolio/:id` (project detail, where `:id` matches an entry in the projects data), and `/contact` (contact page). Each route MUST render its page below the site header and above the site footer, which are present on every route.

#### Scenario: Home route
- **WHEN** a visitor loads `/`
- **THEN** the home page renders inside the layout (header above, footer below)

#### Scenario: Portfolio route
- **WHEN** a visitor loads `/portfolio`
- **THEN** the portfolio page renders, listing the projects from the projects data

#### Scenario: Project detail route with a valid id
- **WHEN** a visitor loads `/portfolio/<id>` where `<id>` is a project present in the projects data
- **THEN** the project detail page renders that project's content

#### Scenario: Contact route
- **WHEN** a visitor loads `/contact`
- **THEN** the contact page renders with the contact form

#### Scenario: Project detail route with an unknown id
- **WHEN** a visitor loads `/portfolio/<id>` where `<id>` matches no project in the projects data
- **THEN** the site renders its fallback content for a missing project rather than throwing an unhandled error (current behavior: the detail page renders with empty project fields)

### Requirement: Unknown routes redirect to home
Any URL not matching a defined route MUST redirect to `/`, and the home page MUST render.

#### Scenario: Catch-all redirect
- **WHEN** a visitor loads `/nonexistent` or any other unmatched URL
- **THEN** the browser ends up at `/` and the home page renders

### Requirement: Scroll position resets on navigation
Navigating to a new route MUST place the visitor at the top of the target page, regardless of the scroll position on the page they left.

#### Scenario: Scroll to top after route change
- **WHEN** a visitor scrolls down the home page, then navigates via a link to another route
- **THEN** the new page opens scrolled to the top
