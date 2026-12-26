// The catalog, the per-session route files and the home example are small copies of facts in the course
// content, kept apart so lesson text does not ship in the shared JavaScript (scale-foundations, D29).
// These tests make sure the copies cannot drift from the content.
import { isWritten, MISTAKES, PLANNED_TITLES, track, WRITTEN_TITLES } from '@/content/catalog';
import { HOME_EXAMPLE } from '@/content/examples';
import { findSession, registry } from '@/content';

// The project has no Node type definitions; this is the one function used.
const fs = jest.requireActual('fs') as { readFileSync: (path: string, encoding: 'utf8') => string };

describe('catalog', () => {
  it('lists exactly the written sessions, with their real titles', () => {
    const fromContent = Object.fromEntries(
      registry.sessions.map(file => [file.session.id as string, file.session.title])
    );
    expect(WRITTEN_TITLES).toEqual(fromContent);
  });

  it('knows every session in the track order, written or planned', () => {
    for (const id of track.sessionOrder) {
      expect(isWritten(id) || id in PLANNED_TITLES).toBe(true);
      expect(isWritten(id) && id in PLANNED_TITLES).toBe(false);
    }
  });

  it('gives every written session its own route file that imports only that session', () => {
    for (const file of registry.sessions) {
      const id = file.session.id as string;
      const route = jest.requireActual(`@/app/track/1/session/${id}`) as { default?: unknown };
      expect(typeof route.default).toBe('function');
      // Its only content import is its own session file (Jest runs from the repo root).
      const source = fs.readFileSync(`src/app/track/1/session/${id}.tsx`, 'utf8');
      const contentImports = source.match(/from '@\/content[^']*'/g) ?? [];
      expect(contentImports).toEqual([`from '@/content/tracks/track-1/${id}'`]);
    }
  });
});

describe('catalog mistakes', () => {
  it('lists every library mistake with its title and the session that uses it', () => {
    const fromContent: Record<string, { title: string; sessionId: string }> = {};
    for (const mistake of registry.mistakes) {
      const file = registry.sessions.find(f =>
        f.challenges.some(c => c.kind !== 'correct' && c.aiSuggestion.mistakeId === mistake.id)
      );
      fromContent[mistake.id] = { title: mistake.title, sessionId: file?.session.id ?? 'unused' };
    }
    expect(MISTAKES).toEqual(fromContent);
  });
});

describe('home example', () => {
  it('matches the session 3 challenge it is copied from', () => {
    const file = findSession(HOME_EXAMPLE.sessionId);
    const challenge = file?.challenges.find(c => c.id === HOME_EXAMPLE.challengeId);
    if (!file || !challenge || challenge.kind === 'correct' || challenge.fix.kind !== 'tap') {
      throw new Error('home example challenge not found or not a tap fix');
    }
    expect(HOME_EXAMPLE.sessionTitle).toBe(file.session.title);
    expect(HOME_EXAMPLE.lines).toEqual(challenge.aiSuggestion.lines);
    expect(HOME_EXAMPLE.faultyLine).toBe(challenge.fix.faultyLine);
    expect(HOME_EXAMPLE.risk).toBe(challenge.riskChoices.find(choice => choice.isRight)?.text);
    expect(HOME_EXAMPLE.corrected).toEqual(challenge.corrected.lines);
  });
});
