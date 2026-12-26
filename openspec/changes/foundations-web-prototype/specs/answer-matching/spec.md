# Spec Delta

## Purpose
Defines how typed student answers are judged so that every valid form of a correct command is accepted, wrong answers get a useful hint, and nothing the student types is ever changed in a way that breaks a correct answer.

## ADDED Requirements

### Requirement: No character stripping
The matcher SHALL NOT remove quotes, braces, parentheses, semicolons or any other characters from student input before comparing it. Input SHALL be limited to 500 characters.

#### Scenario: Answer containing quotes
- **WHEN** the expected answer is `-e "APP_MODE=dev"` and the student types exactly that
- **THEN** the answer is accepted

#### Scenario: Very long input
- **WHEN** the student pastes more than 500 characters
- **THEN** the input is cut at 500 characters and the student is told it was too long

### Requirement: Quote-aware splitting
The matcher SHALL split input into parts on spaces, keeping text inside single or double quotes together as one part. Quote marks that only group a part SHALL NOT change its value. Extra spaces SHALL count as one.

#### Scenario: Quoted and unquoted value
- **WHEN** the expected answer is `-e "APP_MODE=dev"` and the student types `-e APP_MODE=dev`
- **THEN** the answer is accepted

### Requirement: Command-aware comparison
For commands in the flag table, the matcher SHALL ignore flag order before the first non-flag argument, keep a value-taking flag with its value, and treat a short flag and its long form as equal. Parts after the image name, and all parts of commands not in the table, SHALL be compared in order.

#### Scenario: Flags in a different order
- **WHEN** the expected answer is `docker run -d -p 127.0.0.1:8080:80 nginx:1.27`
- **AND** the student types `docker run -p 127.0.0.1:8080:80 --detach nginx:1.27`
- **THEN** the answer is accepted

#### Scenario: Flag after the image name
- **WHEN** the expected answer is `docker run -d nginx:1.27`
- **AND** the student types `docker run nginx:1.27 -d`
- **THEN** the answer is not accepted, because a flag after the image goes to the container, not to docker

#### Scenario: Extra spaces
- **WHEN** the student types the correct command with double spaces between parts
- **THEN** the answer is accepted

### Requirement: Phone keyboard normalisation
The matcher SHALL treat curly quotes as straight quotes before comparing. A part that starts with an en-dash or em-dash SHALL be read as starting with two hyphens if the rest is longer than one character, and one hyphen otherwise.

#### Scenario: Autocorrected dashes
- **WHEN** a phone keyboard turns `--detach` into `—detach`
- **THEN** the answer is accepted

### Requirement: Multiple accepted answers
A challenge SHALL be able to list several accepted answers. Any one of them SHALL pass.

#### Scenario: Two valid fixes
- **WHEN** a challenge accepts both `--user 1000:1000` and a named non-root user
- **THEN** either answer passes

### Requirement: Near-miss hints
A challenge SHALL be able to define known wrong answers with a specific hint for each. When the input matches a known wrong answer, the app SHALL show that hint instead of a generic "try again".

#### Scenario: Using latest again
- **WHEN** the student's fix still uses `:latest`
- **THEN** the hint says the image tag is still floating and suggests pinning a version

### Requirement: Deterministic and testable
The matcher SHALL produce the same result for the same input every time, with no network access. Every challenge with a typed fix SHALL have a table of accepted, rejected and near-miss inputs that automated tests check. Test tables SHALL NOT be included in the site bundle.

#### Scenario: Missing test table
- **WHEN** a challenge has no test table of inputs
- **THEN** the automated tests fail and name the challenge
