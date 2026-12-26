# Spec Delta

## Purpose

Proxies Spotify and GitHub content through the API so third-party credentials stay server-side, powering both public site widgets and admin views.

## ADDED Requirements

### Requirement: Server-only credentials
Third-party API credentials SHALL be held and used only server-side and MUST NOT appear in any API response or in the frontend bundle.

#### Scenario: Response inspection
- **WHEN** any integration response body is inspected
- **THEN** it contains no third-party access tokens, refresh tokens, or client secrets

### Requirement: Public Spotify widget endpoints
The system SHALL serve Spotify content to anonymous callers at `GET /api/v1/integrations/spotify/now-playing`, `GET /api/v1/integrations/spotify/top`, and `GET /api/v1/integrations/spotify/playlists`, in normalized JSON shapes.

#### Scenario: Currently playing
- **WHEN** now-playing is requested while a track is playing on the connected account
- **THEN** the response is 200 with the track's title, artists, and album

#### Scenario: Nothing playing
- **WHEN** now-playing is requested while nothing is playing
- **THEN** the response is 200 with a body indicating no current playback, not an error

#### Scenario: Top content
- **WHEN** top is requested with a time range
- **THEN** the response is 200 with the top artists and tracks for that range

#### Scenario: Playlists
- **WHEN** playlists is requested
- **THEN** the response is 200 with the connected account's playlists and their tracks

### Requirement: Public GitHub widget endpoints
The system SHALL serve GitHub content to anonymous callers at `GET /api/v1/integrations/github/activity` and `GET /api/v1/integrations/github/stats`, in normalized shapes.

#### Scenario: Activity feed
- **WHEN** the activity endpoint is called
- **THEN** the response is 200 with recent public activity entries for the configured account

#### Scenario: Contribution stats
- **WHEN** the stats endpoint is called
- **THEN** the response is 200 with contribution counts for the configured account

### Requirement: Graceful third-party failure
When a third party is unreachable, misconfigured, or not yet connected, integration endpoints SHALL return structured JSON errors without affecting other endpoints, and SHALL distinguish not-configured from third-party failure.

#### Scenario: Integration not configured
- **WHEN** a public integration endpoint is called before its credentials are set
- **THEN** the response indicates the integration is not configured, without leaking the reason

#### Scenario: Third party down
- **WHEN** a third party fails or times out on an integration request
- **THEN** the response is a 502 JSON error and the service keeps serving other endpoints

### Requirement: Server-side response caching
The system SHALL cache each third-party response for a short, configurable TTL, so repeated requests within the TTL do not each reach the third party.

#### Scenario: Burst of requests
- **WHEN** the same integration endpoint is requested several times within the cache TTL
- **THEN** at most one upstream call to the third party is made for that period

### Requirement: Spotify account connection flow
The system SHALL let an authenticated admin connect the Spotify account through a server-side authorization flow that stores the resulting refresh token server-side without exposing it to the browser.

#### Scenario: Initiating connection
- **WHEN** an admin opens the Spotify connect flow with a valid token
- **THEN** they are redirected to Spotify's authorization page for the configured app

#### Scenario: Completing connection
- **WHEN** Spotify redirects back after successful authorization
- **THEN** the tokens are stored server-side and subsequent public Spotify endpoints serve account data

### Requirement: Admin integration status
The system SHALL expose an authenticated endpoint reporting which integrations are configured or connected.

#### Scenario: Status check
- **WHEN** the admin integration status endpoint is called with a valid token
- **THEN** the response lists each supported integration with its connected state
