# Spec Delta

## Purpose
Defines the scripted practice terminal that lets students type real commands safely: it shows recorded output for the commands a session expects and never runs anything.

## ADDED Requirements

### Requirement: Nothing is executed
The practice terminal SHALL NOT execute, evaluate or send student input anywhere. Input SHALL only be compared against the session's expected commands. Input and output SHALL be displayed as plain text, never interpreted as markup or code.

#### Scenario: Typing a dangerous command
- **WHEN** the student types `rm -rf /`
- **THEN** nothing on the device or anywhere else is affected
- **AND** the terminal answers with a friendly message that this command is not part of the session

#### Scenario: Typing markup
- **WHEN** the student types `<script>alert(1)</script>`
- **THEN** the text is shown exactly as typed and nothing runs

### Requirement: Visible practice notice
The terminal SHALL show a short notice that it is a practice terminal and that nothing runs.

#### Scenario: Opening the terminal
- **WHEN** a session shows the terminal
- **THEN** the practice notice is visible without scrolling

### Requirement: Recorded output for expected commands
For each expected command in a session, the terminal SHALL show canned output copied from a real run of that command, recorded during content writing, including real error messages for sessions about errors. Expected commands SHALL be recognised through the answer-matching capability.

#### Scenario: Running the expected command
- **WHEN** the session expects `docker ps` and the student types it
- **THEN** the terminal shows the recorded container list for that session

### Requirement: Honest handling of other input
The terminal SHALL respond to `help`, `clear`, empty input and unknown commands with friendly canned replies. It SHALL NOT pretend that an unrecognised command succeeded.

#### Scenario: Typo in a command
- **WHEN** the student types `dcoker ps`
- **THEN** the terminal shows a "command not found" style reply
- **AND** it does not show success output

#### Scenario: Asking for help
- **WHEN** the student types `help`
- **THEN** the terminal lists the commands this session knows

### Requirement: Per-session state for Linux basics
For Linux basics sessions, the terminal SHALL keep a small per-session state, a current folder and a flat list of pretend file paths, so that commands like `cd`, `ls`, `mkdir` and `rm` change what later commands show. Only `cd`, `mkdir`, `rm`, `cp`, `mv` and `touch` SHALL change this state; `ls`, `pwd` and `cat` only read it.

#### Scenario: Changing folders
- **WHEN** the student types `mkdir app` and then `cd app` and then `pwd`
- **THEN** the terminal shows a path ending in `/app`

#### Scenario: Leaving the session
- **WHEN** the student leaves and reopens the session
- **THEN** the pretend files start from the session's defined starting state
