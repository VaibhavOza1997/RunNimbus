# Spec Delta

## Purpose
Defines the accessibility bar for RunNimbus so that students using small phones, large text, screen readers, colour-blind vision or reduced motion can complete every session.

## ADDED Requirements

### Requirement: WCAG 2.2 AA target
Every screen SHALL meet WCAG 2.2 level AA, checked on a phone-width browser and a desktop browser before release.

#### Scenario: Release check
- **WHEN** a release is prepared
- **THEN** an accessibility check of every screen type reports no AA failures, or the release is blocked

### Requirement: Readable text at any size
Text SHALL scale with the device or browser font-size setting up to 200% without overlapping or cutting off content. Code snippets in sessions SHALL be short enough to read on a phone without horizontal scrolling, or SHALL wrap.

#### Scenario: Large text setting
- **WHEN** the student sets text size to 200%
- **THEN** every session can still be read and completed

### Requirement: Feedback never relies on colour alone
Right, wrong and hint feedback SHALL use text or icons in addition to colour.

#### Scenario: Colour-blind student
- **WHEN** a student who cannot tell red from green answers a challenge
- **THEN** the result is clear from the text and icon alone

### Requirement: Screen reader support
All interactive elements, including the AI suggestion panel, its lines, the fix choices, the token chips and the practice terminal, SHALL have meaningful labels. New terminal output and challenge results SHALL be announced to screen readers.

#### Scenario: Screen reader user picks a faulty line
- **WHEN** a screen reader user moves through the AI suggestion
- **THEN** each line is read with its line number and content and can be selected

#### Scenario: Challenge result
- **WHEN** the student submits an answer
- **THEN** the screen reader announces whether it was right, wrong or a near miss, and the hint

#### Scenario: Terminal output
- **WHEN** the practice terminal prints output
- **THEN** the screen reader announces the new output

### Requirement: Touch targets and keyboard use
Interactive elements SHALL have touch targets of at least 24 by 24 CSS pixels, and every action SHALL also be possible with a keyboard alone on desktop.

#### Scenario: Keyboard-only student
- **WHEN** a student uses only a keyboard on desktop
- **THEN** they can complete a full session including the AI suggestion challenge

### Requirement: Reduced motion
When the device's reduced-motion setting is on, looping animations (including Cloudy and the terminal cursor) SHALL stop and transitions SHALL be minimal.

#### Scenario: Reduced motion on
- **WHEN** reduced motion is enabled
- **THEN** no animation loops on any screen
