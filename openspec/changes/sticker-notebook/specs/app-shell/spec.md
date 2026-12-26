# Spec Delta

## Purpose
The site behaves like an app: it opens on the game, with the main areas one tap away.

## ADDED Requirements

### Requirement: App-first home
The home page SHALL show a first-visit welcome when no session is finished and the station (map, next stop,
Field Guide stickers) when at least one is. It SHALL NOT contain marketing sections.

#### Scenario: Returning learner
- **WHEN** a learner with session 1 finished opens `/`
- **THEN** the page shows the station with session 2 as the next stop and a Continue link to it

### Requirement: Main navigation
Every page except a session in progress SHALL offer Station, Field Guide and You in one navigation landmark,
marking the current page.

#### Scenario: Field Guide
- **WHEN** a learner opens `/field-guide/`
- **THEN** the navigation marks Field Guide as the current page

### Requirement: Motion respects the setting
The wordmark cursor and sticker animations SHALL stay still while reduced motion is on or not yet known.

#### Scenario: Reduced motion
- **WHEN** the device asks for reduced motion
- **THEN** the cursor does not blink and stickers appear without animating
