# Spec Delta

## Purpose
A light game layer that rewards catching mistakes, never speed.

## ADDED Requirements

### Requirement: Stars from accuracy
A finished session SHALL earn 3 stars with no wrong answers and no "show me", 2 stars with one or two wrong
answers and no "show me", and 1 star otherwise. The saved value SHALL be the best earned so far.

#### Scenario: Replay with a mistake
- **WHEN** a student who has 3 stars on session 3 replays it with one wrong answer
- **THEN** the completion screen shows 2 of 3 stars and the saved value stays 3

### Requirement: Mistake Field Guide
The site SHALL have a `/field-guide/` page listing every mistake in the library once, in course order. A
mistake caught in a finished session SHALL show its title, explanation and source; others SHALL show only
where to catch them.

#### Scenario: First catch
- **WHEN** a student finishes session 3 for the first time
- **THEN** the completion screen lists "chmod 777" and "sudo on your own files" as new cards, and the Field
  Guide shows both open

### Requirement: Progress migration
Progress saved by schema 1 SHALL load with its finished sessions kept and no stars or cards.

#### Scenario: Old record
- **WHEN** a schema 1 record with session 1 finished is loaded
- **THEN** session 1 is finished, stars are empty and the record is saved as schema 2 on the next change
