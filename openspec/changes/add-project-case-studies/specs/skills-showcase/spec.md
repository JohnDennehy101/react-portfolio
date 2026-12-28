# Spec Delta

## Purpose

Defines the shared skills dataset — the single source of truth for skills, their years of experience, and the projects that evidence them — and the `/skills` page that presents that matrix so a visitor can go from skill to proof in one click. Downstream consumers (the ML experiment's CV corpus) read the same dataset rather than maintaining their own copy.

## ADDED Requirements

### Requirement: A single shared skills dataset is the source of truth
The site MUST maintain one structured skills dataset recording each skill's name, category, years of experience, and evidence references to the projects demonstrating it. All skills content on the site and all downstream consumers MUST read from this dataset, with no duplicated copies.

#### Scenario: Single source for site and consumers
- **WHEN** skills content is rendered on the site or consumed by the ML experiment's corpus builder
- **THEN** it comes from the same shared dataset file

#### Scenario: Evidence references resolve
- **WHEN** the skills dataset is complete
- **THEN** every skill carries at least one evidence reference to a project in the projects data, enforced by an automated check

### Requirement: The skills page cross-links skills to projects
The `/skills` route MUST render a skills matrix grouped by category, listing each skill with its years of experience and links to the project detail pages that demonstrate it.

#### Scenario: Skills matrix renders
- **WHEN** a visitor loads `/skills`
- **THEN** each skill renders with its category, years of experience, and links to its evidence projects

#### Scenario: Cross-link navigation
- **WHEN** a visitor activates a project link in the skills matrix
- **THEN** the corresponding project detail page renders
