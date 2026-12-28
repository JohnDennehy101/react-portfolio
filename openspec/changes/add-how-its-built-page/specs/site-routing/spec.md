# Spec Delta

## MODIFIED Requirements

### Requirement: Public routes render their pages
The site MUST expose exactly these routes: `/` (home), `/portfolio` (project list), `/portfolio/:id` (project detail, where `:id` matches an entry in the projects data), `/skills` (skills matrix), `/cv` (CV page), `/how-its-built` (engineering story page), and `/contact` (contact page). Each route MUST render its page below the site header and above the site footer, which are present on every route.

#### Scenario: Home route
- **WHEN** a visitor loads `/`
- **THEN** the home page renders inside the layout (header above, footer below)

#### Scenario: Portfolio route
- **WHEN** a visitor loads `/portfolio`
- **THEN** the portfolio page renders, listing the projects from the projects data

#### Scenario: Project detail route with a valid id
- **WHEN** a visitor loads `/portfolio/<id>` where `<id>` is a project present in the projects data
- **THEN** the project detail page renders that project's content

#### Scenario: Skills route
- **WHEN** a visitor loads `/skills`
- **THEN** the skills page renders inside the layout (header above, footer below)

#### Scenario: CV route
- **WHEN** a visitor loads `/cv`
- **THEN** the CV page renders inside the layout (header above, footer below)

#### Scenario: How-its-built route
- **WHEN** a visitor loads `/how-its-built`
- **THEN** the engineering story page renders inside the layout (header above, footer below)

#### Scenario: Contact route
- **WHEN** a visitor loads `/contact`
- **THEN** the contact page renders with the contact form

#### Scenario: Project detail route with an unknown id
- **WHEN** a visitor loads `/portfolio/<id>` where `<id>` matches no project in the projects data
- **THEN** the site renders its fallback content for a missing project rather than throwing an unhandled error (current behavior: the detail page renders with empty project fields)
