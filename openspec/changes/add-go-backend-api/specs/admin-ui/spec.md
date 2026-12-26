# Spec Delta

## Purpose

The authenticated admin area of the React site: login, content management screens, the contact inbox, and integration status.

## ADDED Requirements

### Requirement: Admin login screen
The site SHALL provide an admin login screen that exchanges credentials for tokens via the auth API.

#### Scenario: Visiting the admin section unauthenticated
- **WHEN** an unauthenticated visitor opens the admin section
- **THEN** the login screen is shown

#### Scenario: Successful login
- **WHEN** valid admin credentials are submitted
- **THEN** the admin is taken to the admin dashboard and subsequent admin screens operate as authenticated

#### Scenario: Failed login
- **WHEN** invalid credentials are submitted
- **THEN** an error message is shown and admin screens are not shown

### Requirement: Admin route protection
Admin screens SHALL only be reachable with a valid session; navigation to a protected screen without one SHALL end at the login screen.

#### Scenario: Direct URL access without a session
- **WHEN** an admin screen URL is opened while unauthenticated
- **THEN** the login screen is shown instead

#### Scenario: Session expiry
- **WHEN** the admin's session can no longer be refreshed while using admin screens
- **THEN** the admin is returned to the login screen

### Requirement: Token lifecycle handling
The admin area SHALL use the access token for API calls, attempt a refresh when a call returns 401 due to expiry, and treat a failed refresh as the end of the session.

#### Scenario: Access token expiry mid-use
- **WHEN** an admin request returns 401 due to an expired access token
- **THEN** a refresh is attempted and the original request retried on success

#### Scenario: Refresh failure
- **WHEN** the refresh attempt fails
- **THEN** the admin is logged out

### Requirement: Project management screens
The admin area SHALL provide screens to list, create, edit, delete, and reorder projects through the projects API.

#### Scenario: Editing a project
- **WHEN** the admin edits and saves a project
- **THEN** the saved version is reflected in the admin list and on the public site

### Requirement: Blog management screens
The admin area SHALL provide screens to list, create, edit, publish, and unpublish posts through the blog API.

#### Scenario: Publishing a draft
- **WHEN** the admin publishes a draft from the blog screens
- **THEN** the post is listed as published and appears on the public blog

### Requirement: CV editor screen
The admin area SHALL provide a screen that edits the structured CV and saves it through the CV API.

#### Scenario: Saving the CV
- **WHEN** the admin edits CV sections and saves
- **THEN** the public about section reflects the changes on its next fetch

### Requirement: Contact inbox screen
The admin area SHALL provide an inbox screen listing messages with read state and supporting marking read and deleting through the contact API.

#### Scenario: Reading a new message
- **WHEN** the admin opens a new message in the inbox
- **THEN** it is marked read and shown as such in the list

### Requirement: Integration status screen
The admin area SHALL provide a screen showing each integration's connected state and supporting the Spotify connection flow.

#### Scenario: Viewing integration status
- **WHEN** the admin opens the integrations screen
- **THEN** each supported integration is listed with its current connected state
