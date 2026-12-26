# Spec Delta

## Purpose
Defines how a student's progress is kept on their own device without accounts or personal data, how it survives content updates, and how the student can move or restore it.

## ADDED Requirements

### Requirement: Progress stays on the device
Progress SHALL be stored only on the student's device. It SHALL NOT be sent to any server. It SHALL contain no name, email, device identifier, timestamps or other personal data, only content IDs, completion state (including the self-reported real-run badge) and version numbers.

#### Scenario: Finishing a session
- **WHEN** a student finishes a session
- **THEN** the session ID is saved on the device
- **AND** no network request carries progress data

### Requirement: Fixed storage key
Progress SHALL be stored under one fixed key that does not include a user ID.

#### Scenario: First visit
- **WHEN** a student opens the app for the first time
- **THEN** a new empty progress record is created under the fixed key

### Requirement: Versioned progress record
The progress record SHALL include a schema version and the content version it was saved against.

#### Scenario: Saving progress
- **WHEN** progress is saved
- **THEN** the record includes both the schema version and the content version

### Requirement: Validation on read
When progress is loaded, the app SHALL check that it is well-formed. If it is corrupted or unreadable, the app SHALL NOT crash; it SHALL keep a copy of the bad data where possible, start fresh, and tell the student in plain words.

#### Scenario: Corrupted progress
- **WHEN** the stored progress cannot be parsed
- **THEN** the app starts with empty progress
- **AND** shows a message that saved progress could not be read

### Requirement: Migration across versions
When the stored schema or content version is older than the app's, the app SHALL upgrade the record so that completed sessions whose IDs still exist stay completed. Completions of sessions that no longer exist SHALL be ignored, not cause errors. When the stored version is newer than the app's, the app SHALL keep the fields it understands and leave the rest untouched.

#### Scenario: Content updated with a new session
- **WHEN** a student who finished sessions 1 to 5 opens a newer version with an extra session inserted
- **THEN** sessions 1 to 5 still show as completed

#### Scenario: Older app reads newer progress
- **WHEN** progress saved by a newer app version is read by an older one
- **THEN** the older app shows what it understands and does not delete unknown data

### Requirement: Export and import code
The student SHALL be able to export progress as a short text code and import it on another device or browser. The code SHALL include a version and a checksum that catches typing and copying errors, and SHALL contain no personal data. An invalid code SHALL be rejected without changing existing progress. The checksum is not tamper protection; a student who edits their own code only changes their own progress.

#### Scenario: Moving to a new phone
- **WHEN** a student imports a valid code on a new device
- **THEN** their completed sessions appear on the new device

#### Scenario: Browser cleared stored data
- **WHEN** the browser has deleted stored progress (for example Safari after about 7 days without a visit)
- **AND** the student imports their saved export code
- **THEN** their completed sessions are restored

#### Scenario: Invalid code
- **WHEN** a student imports a code with a wrong checksum
- **THEN** the import is rejected with a plain message
- **AND** existing progress is unchanged

### Requirement: Reset
The student SHALL be able to reset all progress after confirming.

#### Scenario: Reset confirmed
- **WHEN** the student confirms reset
- **THEN** all completion state is cleared

### Requirement: Per-device notice
The app SHALL tell the student, in plain words, that progress is saved only on this device and browser, and point to the export code.

#### Scenario: Viewing the progress screen
- **WHEN** the student opens the progress or settings screen
- **THEN** the per-device notice and the export option are visible
