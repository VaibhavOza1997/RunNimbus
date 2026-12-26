# Spec Delta

## Purpose
Defines what the public site must show and must not claim, so a first-time visitor can tell in seconds what
RunNimbus is, who it is for and how it differs from asking an AI assistant, and so every screen shares one
accessible look.

## ADDED Requirements

### Requirement: Home page explains the product
The home page SHALL show, before the session list: a headline, one sentence saying who it is for and what a
session does, a primary action that opens session 1, a "How a session works" section listing the four
session parts by their in-app names, and a "Why not just ask an AI?" section.

#### Scenario: First visit
- **WHEN** a visitor with no saved progress opens `/` on a 1280×800 screen
- **THEN** the headline, the sentence and the "Start session 1" action are visible without scrolling

#### Scenario: Phone visit
- **WHEN** the same page is opened at 360 px wide
- **THEN** nothing scrolls sideways and the primary action is reachable without horizontal scrolling

### Requirement: Returning learners continue first
When saved progress has at least one finished session, the home page SHALL show a "Continue" bar above the
hero naming the next session and linking to it. When every written session is finished, the bar SHALL say
so instead of offering a session.

#### Scenario: Learner with progress
- **WHEN** a learner who finished session 1 opens `/`
- **THEN** the first action on the page is "Continue" and it opens session 2

### Requirement: Honest claims only
Site copy SHALL NOT contain invented metrics, testimonials, user counts, ratings, urgency, prices or the name
of any real AI product. The home page SHALL state how many sessions are ready out of the track total,
computed from the content registry.

#### Scenario: Partial track
- **WHEN** 4 of 13 sessions are written
- **THEN** the home page says "4 of 13 sessions are ready" and lists the rest as still being written

### Requirement: Accessible visual system
All text SHALL meet WCAG 2.2 AA contrast (4.5:1, or 3:1 for text 24 px and larger) against its background,
every interactive element SHALL show a visible focus indicator, and the practice AI panel SHALL remain
visually distinct from Cloudy and from teaching text.

#### Scenario: Contrast check
- **WHEN** each colour pair in `src/ui/theme.ts` used for text is measured
- **THEN** every pair meets the ratio above

### Requirement: Page metadata
Every route SHALL set a page title, and every page except the not-found page SHALL set a meta description.
The home page and the share page SHALL set Open Graph title and description. No metadata SHALL load a
third-party resource.

#### Scenario: Shared link
- **WHEN** the exported `dist/index.html` is read
- **THEN** it contains a `<title>`, a `meta name="description"` and `og:title` / `og:description` tags
