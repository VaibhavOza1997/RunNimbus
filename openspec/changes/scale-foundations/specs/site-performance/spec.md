# Spec Delta

## Purpose
Keeps the site fast as the course grows: a page downloads its own lesson text and the shared code, never
the whole course.

## ADDED Requirements

### Requirement: Lesson text ships only with its own page
The JavaScript that every page loads SHALL contain no lesson content. A written session's content SHALL
be loaded only by that session's page, including when the visitor arrives by an in-app link.

#### Scenario: Build check
- **WHEN** `npm run build` runs
- **THEN** it fails if any script loaded by every exported page contains a challenge ID, or if a written
  session page does not load a chunk containing its own challenge IDs

#### Scenario: Client navigation
- **WHEN** a visitor opens `/` and follows the link to session 3
- **THEN** the browser fetches session 3's chunk and no other session's chunk

### Requirement: Size budgets
The build SHALL fail when the scripts loaded by every page exceed 360 KB gzipped, or any exported HTML page
exceeds 80 KB.

#### Scenario: Over budget
- **WHEN** a change makes the shared scripts 360,001 bytes gzipped
- **THEN** `npm run build` exits with an error naming the budget
