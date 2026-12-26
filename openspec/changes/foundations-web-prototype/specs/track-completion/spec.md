# Spec Delta

## Purpose
Defines what finishing a track means, what the student sees and can share when they finish, the optional real-run finale on their own computer, and how completions are counted without collecting personal data.

## ADDED Requirements

### Requirement: Completion definition
A track SHALL count as complete when every simulated session in it is finished, in any order. The optional real run SHALL NOT be required for completion.

#### Scenario: All sessions finished
- **WHEN** the student finishes a session and all 13 Track 1 sessions are now finished
- **THEN** the track is marked complete and the completion page opens

#### Scenario: Real run skipped
- **WHEN** the student finishes all sessions but skips the real run
- **THEN** the track is still complete

### Requirement: Static completion page
Finishing a track SHALL send the browser to a static completion page at a fixed URL per track (`/done/track-1/` for Track 1) with a full page load, so the host receives a request for that page. The URL SHALL carry no identifiers, names or query parameters about the student.

#### Scenario: Opening the completion page
- **WHEN** a student finishes Track 1
- **THEN** the browser requests `/done/track-1/` from the host and shows the completion page
- **AND** the URL contains no student data

### Requirement: Share card
The completion page SHALL offer a share action that shares the fixed link to the track's share landing page (`/start/track-1/` for Track 1), plus a short fixed message. The share SHALL NOT include the student's progress, name or any identifier. A friend opening the link SHALL be able to start Track 1 in the browser without installing anything.

#### Scenario: Friend opens a shared link
- **WHEN** a friend opens the shared link on a phone
- **THEN** they see the share landing page and can start session 1 in the browser

### Requirement: Share landing page
Each track SHALL have a static share landing page that explains the track and links to its first session. The app itself SHALL NOT link to this page, so that its visits come from shared links.

#### Scenario: Home screen does not count as a share
- **WHEN** a student opens the app's home screen or moves between sessions
- **THEN** no request for the share landing page is made

### Requirement: Directional, private counting
The project SHALL measure completions and shares only as aggregate visit counts of the completion page and the share landing page. Counting SHALL use no cookies, no device or user identifiers, no personal data collected by the project, and no write endpoint operated by the project. Reports SHALL label these numbers as approximate, because automated traffic can inflate them.

#### Scenario: Counting a completion
- **WHEN** a student opens the completion page
- **THEN** at most an aggregate page-view count changes
- **AND** no cookie is set and no identifier is sent

### Requirement: Optional real-run finale
The capstone SHALL offer an optional real run on the student's own computer: build the student's image from the minimal Dockerfile and run it as a non-root user, published on 127.0.0.1. All commands SHALL follow the learning-content safe-command rules, and the finale SHALL include clean-up commands.

#### Scenario: Copying the real-run commands
- **WHEN** the student opens the real-run steps
- **THEN** every command uses a pinned image tag, a non-root user and a 127.0.0.1 port binding
- **AND** clean-up commands to stop and remove the container and image are listed

### Requirement: Real-run support material
The real-run finale SHALL include a "check before you start" list (supported operating systems, admin rights, virtualisation), a list of common errors with fixes, and links to the official Docker installation documentation instead of custom install guides. It SHALL state that Chromebooks and phones cannot do the real run, and that this does not affect completion.

#### Scenario: Student on a school laptop
- **WHEN** a student cannot install Docker because they lack admin rights
- **THEN** the support material explains this and confirms their track completion is unaffected

### Requirement: Real-run badge
A student who completes the real run SHALL be able to mark it as done and receive a separate badge. The badge SHALL be self-reported and SHALL NOT be presented as a verified certificate.

#### Scenario: Marking the real run done
- **WHEN** the student marks the real run as done
- **THEN** the real-run badge appears alongside the track completion
