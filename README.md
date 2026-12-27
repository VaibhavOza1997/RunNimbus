# RunNimbus

A free learning game for people who know the basics of one programming language and are new to the
terminal. Each short session teaches one idea, lets you try it in a practice terminal, shows what can go
wrong, and then asks you to check a suggestion from a practice AI that may contain a mistake. Cloudy, the
guide, encourages you and is never the source of mistakes.

**Track 1** goes from your first terminal command to running your first container safely. Kubernetes is
where later tracks are headed.

**Status:** prototype. All 13 sessions of Track 1 are written. The site is a static web app; Android comes later.

## Principles

- **Free, with no money involved.** The prototype has no ads, donations, sponsors or paid tier.
- **No personal data.** No accounts, no sign-up, no cookies and no tracking scripts. Progress stays in your
  browser. See the in-app privacy page.
- **Safe by default.** Every command you are invited to copy uses a pinned image tag, binds ports to
  `127.0.0.1`, avoids `sudo` and root users, and never contains a secret. The build checks this.
- **For ages 13 and up.**

## Run it locally

Needs Node.js 22.19 or newer.

```bash
npm ci
npx expo start --web        # development server at http://localhost:8081
```

## Check and build

| Command | What it does |
|---|---|
| `npm run lint` | ESLint, including architecture rules (`src/core` cannot import UI, React or browser storage) |
| `npm test` | Unit, component and integration tests (Jest) |
| `npm run validate` | Checks all course content: IDs, order, teach-before-test, safe copyable commands, answer test tables |
| `npm run type-check` | TypeScript |
| `npm run build` | Type-check, validate, then export the static site to `dist/` and check its inline scripts against the CSP |
| `npm run audit-gate` | Fails on high or critical advisories in shipped dependencies unless an approved exception exists in `docs/security/audit-exceptions.json` |
| `npx wrangler dev` | Serves `dist/` locally the way Cloudflare will, with the security headers from `public/_headers` |

CI (`.github/workflows/ci.yml`) runs lint, tests, build and the audit gate on every push and pull request.

## How it is put together

```text
src/app/        routes (Expo Router, static export): track map, session player, settings,
                completion page, share page, privacy page, 404
src/ui/         components: Cloudy, AI suggestion panel, practice terminal, answer inputs
src/core/       plain TypeScript game logic with no UI: content schema and validator, answer matcher,
                terminal simulator, session flow, progress and export codes
src/platform/   the only code that touches browser APIs (storage, clipboard, share)
src/content/    the course: concepts, mistakes, Track 1 sessions, answer test tables
```

Design documents: `openspec/changes/foundations-web-prototype/` (proposal, design, specs, tasks) and
`docs/architecture/README.md` (system, network, data-flow and component maps with a decision log).

## Hosting and security

The site is plain static files served by Cloudflare Workers static assets (`wrangler.jsonc`): no server
code, no database and no secrets in the bundle. Every response carries a strict Content Security Policy
(scripts only from the site itself, plus one hashed inline script that Expo needs), `nosniff`, a strict
referrer policy and a permissions policy that turns off camera, microphone, location and payments.
Deployment uses a narrowly scoped Cloudflare API token that the maintainer keeps outside the repository.

Completions and shares are counted only as aggregate visits to two static pages (`/done/track-1/` and
`/start/track-1/`), using the host's own request totals.

## Contributing and questions

Open an issue on GitHub. Please do not post personal details.

## License

Not yet chosen; until a license is added, all rights are reserved.
