# Spec Delta

## Purpose
Defines Cloudy, the guide character: an original mascot who encourages students with specific feedback, never uses guilt, and is never the source of deliberate mistakes.

## ADDED Requirements

### Requirement: Encouraging, specific feedback
After a student answers a challenge, Cloudy SHALL respond with feedback that names what the student did or what to look at, not only a generic phrase. Feedback lines SHALL come from content written per challenge.

#### Scenario: Catching a root user mistake
- **WHEN** the student correctly flags that a container runs as root
- **THEN** Cloudy's line names the root problem, not just "Good job!"

#### Scenario: Wrong answer
- **WHEN** the student answers wrongly
- **THEN** Cloudy suggests what to look at next, in an encouraging tone, without blame

### Requirement: No guilt mechanics
The app SHALL NOT use streak penalties, loss of progress, lives, energy, countdown pressure, or guilt-based messages ("you let Cloudy down"). The app SHALL NOT track how long the student has been away.

#### Scenario: Returning after a break
- **WHEN** a student with saved progress opens the app
- **THEN** the track map highlights the next unfinished session with a neutral greeting
- **AND** no message mentions missed days or lost streaks

### Requirement: Cloudy is never wrong on purpose
Cloudy SHALL NOT present deliberate mistakes. Mistakes SHALL only come from the separate AI suggestion panel.

#### Scenario: Mistake reference in a Cloudy line
- **WHEN** content gives a Cloudy line a mistake reference
- **THEN** type-checking fails, because Cloudy lines have no mistake field

#### Scenario: Reviewing Cloudy's lines
- **WHEN** the content review before release reads every Cloudy line
- **THEN** no line recommends an unsafe command or a deliberate mistake

### Requirement: Mood follows events
Cloudy's mood or pose SHALL change based on what just happened (for example, a correct answer, a wrong answer, a finished session), not based on fixed content. Cloudy SHALL never look worried or sad because of a wrong answer; after a wrong answer Cloudy SHALL show a "let's look together" mood.

#### Scenario: Wrong answer mood
- **WHEN** the student answers wrongly
- **THEN** Cloudy shows the "let's look together" mood

### Requirement: Original design
Cloudy's artwork SHALL be original and SHALL NOT copy or closely resemble existing mascots such as Docker's whale or the Kubernetes children's book characters.

#### Scenario: Design review
- **WHEN** Cloudy's artwork is reviewed before release
- **THEN** it is confirmed as original artwork owned by the project

### Requirement: Respect reduced motion
Cloudy's animations SHALL stop looping when the device's reduced-motion setting is on.

#### Scenario: Reduced motion enabled
- **WHEN** the device has reduced motion turned on
- **THEN** Cloudy appears without looping animation
