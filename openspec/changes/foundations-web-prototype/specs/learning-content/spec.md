# Spec Delta

## Purpose
Defines how course content is organised and checked, so that every session teaches before it tests, saved progress survives content edits, and later tracks can reuse concepts and mistakes.

## ADDED Requirements

### Requirement: Content hierarchy
Course content SHALL be organised as tracks, each containing an ordered list of sessions. Each session SHALL contain one or more concepts and one or more challenges. Concepts and mistakes SHALL live in shared libraries that any track can reference.

#### Scenario: Track 1 structure
- **WHEN** the Track 1 content marked complete is loaded
- **THEN** it contains 13 sessions in the order defined by the track's order list
- **AND** each session references at least one concept and at least one challenge

#### Scenario: Reusing a mistake in a later track
- **WHEN** a later track references a mistake already defined in the shared mistake library
- **THEN** the same mistake definition is used without being copied

### Requirement: Stable identifiers
Every track, session, concept, challenge and mistake SHALL have a stable, human-readable string ID that does not encode its position. Order SHALL be defined by a separate order list. IDs SHALL never be reused for different content.

#### Scenario: Inserting a new session
- **WHEN** a new session is inserted between two existing sessions
- **THEN** the IDs of all existing sessions stay the same
- **AND** a student's saved completion of existing sessions is still recognised

### Requirement: Teach before test
Each challenge SHALL list the concepts it tests. Every listed concept, and the concept of the challenge's mistake if it has one, SHALL be taught in the same session or in a session reachable through declared prerequisites. Each AI suggestion SHALL contain at most one mistake.

#### Scenario: Challenge uses an untaught concept
- **WHEN** content validation finds a challenge that depends on a concept not yet taught
- **THEN** validation fails and names the challenge and the missing concept

### Requirement: Session teaching order
Every session SHALL present its parts in this order: teach the concept, have the student do it correctly, show a short story of what goes wrong, then present the AI suggestion challenge.

#### Scenario: Session order
- **WHEN** a student opens any session
- **THEN** the AI suggestion challenge appears only after the teach, practice and consequence parts

### Requirement: Correct suggestions are included
Track 1 SHALL include at least two AI suggestions that contain no mistake, where the right response is to accept the suggestion. A track marked partial, used only for a tester preview, is exempt from this rule and from the session count, and SHALL NOT be released publicly.

#### Scenario: Counting correct suggestions
- **WHEN** content validation runs on Track 1 marked complete
- **THEN** it fails if fewer than two AI suggestions are marked as correct

### Requirement: Build-time content validation
All content SHALL be checked against a schema before the site is built, and the build command SHALL run validation before export. Validation SHALL fail the build on: a missing or malformed field, a duplicate ID, a prerequisite cycle, a reference to an unknown ID, a teach-before-test violation, or an unsafe copyable command. Each failure message SHALL name the file, the content ID, the rule and what to fix.

#### Scenario: Broken content blocks the build
- **WHEN** a content file has a duplicate ID
- **THEN** the build stops and reports the duplicate ID and the files involved

#### Scenario: Valid content builds
- **WHEN** all content passes validation
- **THEN** the build continues and the content is bundled with the site

### Requirement: Mistakes only in AI suggestions
Deliberate mistakes SHALL only be defined in the AI suggestion part of a challenge. Guide (Cloudy) lines, teaching text and copyable commands SHALL NOT contain deliberate mistakes.

#### Scenario: Mistake placed in teaching text
- **WHEN** content validation finds a mistake reference outside an AI suggestion field
- **THEN** validation fails

### Requirement: Safe copyable commands
Content SHALL mark every command a student is invited to copy as copyable. Each copyable command SHALL use a pinned image tag other than `latest`, bind published ports to 127.0.0.1, not use `sudo`, `--privileged` or a root user, and not put a literal secret value on the command line. A copyable Dockerfile SHALL switch to a non-root user with a `USER` line. Checks a rule cannot decide are covered by a human content review before release.

#### Scenario: Copyable command publishes on all interfaces
- **WHEN** content validation finds a copyable command with `-p 8080:80`
- **THEN** validation fails and says to use `127.0.0.1:8080:80`

#### Scenario: Copyable command uses a floating tag
- **WHEN** content validation finds a copyable command using `:latest` or no tag
- **THEN** validation fails and names the command
