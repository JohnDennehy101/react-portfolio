# Spec Delta

## Purpose

Serves published blog posts publicly with markdown bodies and gives the admin full drafting and publishing control.

## ADDED Requirements

### Requirement: Public listing of published posts
The system SHALL list published posts at `GET /api/v1/blog/posts` newest-first, without authentication, and SHALL NOT include drafts.

#### Scenario: Draft exclusion
- **WHEN** a draft post exists alongside published posts and the public list is fetched
- **THEN** the response contains only the published posts, newest first

### Requirement: Public post detail
The system SHALL serve a published post at `GET /api/v1/blog/posts/{slug}` with its markdown body, and SHALL return 404 for drafts and unknown slugs on the public endpoint.

#### Scenario: Published post
- **WHEN** a published post's slug is requested
- **THEN** the response is 200 with title, slug, publication date, and markdown body

#### Scenario: Draft requested publicly
- **WHEN** a draft post's slug is requested without a token
- **THEN** the response is 404

### Requirement: Admin post CRUD with drafts
The system SHALL let an authenticated admin create, update, and delete posts, where new posts start as drafts and can be published and unpublished by the admin.

#### Scenario: Create draft
- **WHEN** an admin creates a post
- **THEN** the response is 201 and the post is not publicly listed until published

#### Scenario: Publish
- **WHEN** an admin publishes a draft
- **THEN** the post appears in the public listing with its publication date set

#### Scenario: Unpublish
- **WHEN** an admin unpublishes a post
- **THEN** the post no longer appears in public responses

#### Scenario: Delete
- **WHEN** an admin deletes a post
- **THEN** the response is 204 and the post is absent from all listings

#### Scenario: Unauthenticated write
- **WHEN** post creation, update, or deletion is attempted without a valid token
- **THEN** the response is 401

### Requirement: Post validation
The system SHALL require a title, a unique slug, and a body on create and update, rejecting invalid payloads with field-level errors.

#### Scenario: Missing body
- **WHEN** a post is created without a body
- **THEN** the response is 400 with a validation error naming the body

#### Scenario: Duplicate slug
- **WHEN** a post is created with a slug already used by another post
- **THEN** the response is 400 with a validation error naming the slug
