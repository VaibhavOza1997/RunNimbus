# Spec Delta

## Purpose
Defines the core challenge of RunNimbus: the student judges a scripted AI suggestion, decides whether it is safe, names the risk if there is one, and fixes it.

## ADDED Requirements

### Requirement: Judge before fixing
For every AI suggestion, the student SHALL first decide whether to accept it or flag it. If the student flags it, the student SHALL then name the risk from two to four plain-language choices, and then fix it.

#### Scenario: Flagging a risky suggestion
- **WHEN** the student flags a suggestion that runs a container as root
- **AND** chooses "the app runs with full admin rights inside the container"
- **THEN** the fix step opens

#### Scenario: Accepting a correct suggestion
- **WHEN** the student accepts a suggestion that contains no mistake
- **THEN** the challenge counts as passed
- **AND** the guide explains why the suggestion was safe

#### Scenario: Flagging a correct suggestion
- **WHEN** the student flags a suggestion that contains no mistake
- **THEN** the challenge is not passed yet
- **AND** the guide explains what makes the suggestion safe and lets the student try again

### Requirement: Suggestion labels
Each risky suggestion SHALL be classified in content as either "works but risky" or "broken". After the student answers, the app SHALL show which kind it was.

#### Scenario: Works but risky
- **WHEN** the student finishes a challenge about `:latest`
- **THEN** the app explains that the command runs today but can break or change later

### Requirement: Suggestion panel is visibly separate and non-copyable
The AI suggestion SHALL appear in a panel that looks clearly different from the guide and from teaching text, carries a persistent "may contain mistakes" label, and offers no copy action. The panel SHALL NOT imitate the name or branding of any real AI product.

#### Scenario: Trying to copy a suggestion
- **WHEN** the student looks for a way to copy the suggestion
- **THEN** no copy button is offered

### Requirement: Corrected version after the challenge
After a risky suggestion's challenge is finished, the app SHALL show the corrected version with a copy action. For a correct suggestion, the original is shown as the copyable version.

#### Scenario: Finishing a risky challenge
- **WHEN** the student finishes the fix step
- **THEN** the corrected version appears with a copy action
- **AND** it passes the safe copyable command rules

### Requirement: Fix step input
The fix step SHALL accept either a tap-to-select choice (pick the faulty line, then pick a fix from three or four options) or a short typed command, as defined by the challenge content. Typed fixes SHALL be judged by the answer-matching capability.

#### Scenario: Tap-to-select fix
- **WHEN** the student taps the line `-p 5432:5432` and chooses `-p 127.0.0.1:5432:5432`
- **THEN** the fix counts as correct

### Requirement: No penalty for mistakes
Wrong answers SHALL NOT remove lives, energy, points or progress. After two wrong attempts at the same step, the app SHALL offer a smaller hint or a "show me" option.

#### Scenario: Two misses
- **WHEN** the student answers the same step wrongly twice
- **THEN** a "show me" option appears
- **AND** using it still lets the student complete the session
