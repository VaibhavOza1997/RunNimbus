# Spec Delta

## Purpose
Defines the security guarantees of the RunNimbus website: no server-side code or write endpoints to attack, strict browser security headers, no untrusted scripts, controlled dependencies, and protected accounts for publishing.

## ADDED Requirements

### Requirement: Static only, no write endpoints
The website SHALL be served as pre-built static files. The project SHALL NOT operate any endpoint that accepts writes, logins, uploads or form submissions. The learning app SHALL request only its own static files.

#### Scenario: Network drops during a session
- **WHEN** a student loads a session and then loses network access
- **THEN** the current session continues to work
- **AND** no request fails because a server was needed

### Requirement: Security headers
Every response SHALL include a Content Security Policy that allows scripts, styles, images and connections only from the site's own origin unless an exception is approved and recorded in the design (the standing exception is inline styles; inline scripts are never allowed except by hash), plus headers that block framing by other sites, stop content-type guessing, limit referrer information, and turn off browser features the app does not use (camera, microphone, location and similar).

#### Scenario: Another site tries to frame RunNimbus
- **WHEN** another website embeds runnimbus.dev in an iframe
- **THEN** the browser refuses to display it

#### Scenario: Injected third-party script
- **WHEN** a script from an unapproved origin tries to load on the page
- **THEN** the browser blocks it under the Content Security Policy

### Requirement: HTTPS only
The site SHALL be reachable only over HTTPS. Plain HTTP requests SHALL be redirected to HTTPS.

#### Scenario: HTTP request
- **WHEN** a browser requests `http://runnimbus.dev/`
- **THEN** it ends up on `https://runnimbus.dev/`

### Requirement: No third-party scripts or trackers
The site SHALL NOT load third-party scripts, ad code, tracking pixels or fonts from other origins, except an exception approved and recorded in the design with its reason and allowed origin.

#### Scenario: Reviewing loaded resources
- **WHEN** a reviewer opens the site with browser developer tools
- **THEN** every loaded resource comes from the site's own origin or an approved, recorded exception

### Requirement: No reflected input
The site SHALL NOT insert URL query strings, URL fragments or other external input into the page as markup. Session pages SHALL exist only for known session IDs; any other path SHALL get a static not-found page that links to the track map.

#### Scenario: Malicious link
- **WHEN** someone opens `/track/1/session/<script>` or another unknown session path
- **THEN** the not-found page is shown with a link to the track map
- **AND** nothing from the URL is rendered as markup

### Requirement: Dependency policy
The built site SHALL have zero known critical or high vulnerabilities in dependencies that end up in the exported site at release time. A finding in build-only tooling that cannot reach the exported site SHALL be recorded with its reason and review date, and needs owner approval. Every new dependency SHALL be approved by the owner before it is added. Unused dependencies SHALL be removed. Automated dependency alerts SHALL be enabled on the repository.

#### Scenario: Audit before release
- **WHEN** a release is prepared
- **THEN** a dependency audit reports no critical or high findings in shipped dependencies, and every other finding has an approved exception record, or the release is blocked

### Requirement: No secrets in the repository or bundle
No API keys, tokens or credentials SHALL be stored in the repository or in the built site. Publishing SHALL use a deploy credential that can only update this one site, kept outside the repository.

#### Scenario: Accidental secret commit
- **WHEN** a commit containing a credential is pushed
- **THEN** repository secret scanning or push protection flags or blocks it

### Requirement: Protected publishing accounts
Every account that can change the site, the domain or the source code SHALL use two-factor login with an authenticator app or security key, with recovery codes kept offline. The domain SHALL have auto-renew and transfer lock enabled.

#### Scenario: Account security check
- **WHEN** the owner reviews account settings before a release
- **THEN** two-factor login is active on the source-code host and the hosting/domain account
- **AND** the domain shows auto-renew and transfer lock as enabled

### Requirement: Plain-English privacy page
The site SHALL have a static privacy page, linked from every screen, that explains in plain English what data is and is not collected and that the intended audience is 13 and older.

#### Scenario: Student opens the privacy page
- **WHEN** a student taps the privacy link on any screen
- **THEN** the privacy page opens and states that the audience is 13 and older

### Requirement: Privacy page contents
The privacy page SHALL state that the app collects no personal data and has no accounts, that progress stays on the student's device, and that the host counts requests to the completion page and the share landing page and processes IP addresses under its own linked privacy policy.

#### Scenario: Reading what is collected
- **WHEN** a student reads the privacy page
- **THEN** it lists that the app collects nothing, progress stays on the device, and the host counts page requests under its linked policy

### Requirement: Contact without email
The privacy page SHALL offer a way to contact the project that does not require publishing or sharing an email address, such as the public issue tracker.

#### Scenario: Finding the contact route
- **WHEN** a student looks for how to ask a privacy question
- **THEN** the page links to the public issue tracker and shows no email address

### Requirement: Privacy page stays current
Any change that alters data handling SHALL update the privacy page in the same change, before release.

#### Scenario: Analytics fallback triggered
- **WHEN** a change adds the analytics-script fallback
- **THEN** that change also updates the privacy page before it is released
