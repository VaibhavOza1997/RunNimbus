// One broken registry per validator rule. Each entry names the rule and the file/ID the message must contain.
import { ids, type Registry, type RiskyChallenge } from '../../types';
import { cloneValid } from '../valid';

export interface BrokenFixture {
  name: string;
  registry: Registry;
  rule: string;
  file: string;
  id: string;
}

function broken(
  name: string,
  rule: string,
  file: string,
  id: string,
  mutate: (r: Registry) => void
): BrokenFixture {
  const registry = cloneValid();
  mutate(registry);
  return { name, registry, rule, file, id };
}

const S1 = 'tracks/fixture/s1-terminal.ts';
const S2 = 'tracks/fixture/s2-images.ts';
const risky = (r: Registry, id: string) =>
  r.sessions[1].challenges.find(c => c.id === id) as RiskyChallenge;

export const brokenFixtures: BrokenFixture[] = [
  broken('duplicate ID', 'duplicate-id', S2, 'fx-ch-ls', r => {
    r.sessions[1].challenges[2].id = ids.challenge('fx-ch-ls');
    r.sessions[1].session.challengeIds[2] = ids.challenge('fx-ch-ls');
  }),
  broken('unknown concept', 'unknown-reference', S1, 'fx-s1-terminal', r => {
    r.sessions[0].session.conceptIds.push(ids.concept('fx-c-missing'));
  }),
  broken('session missing from order list', 'order-list', S2, 'fx-s2-images', r => {
    r.track.sessionOrder = [r.track.sessionOrder[0]];
  }),
  broken('prerequisite cycle', 'prerequisite-cycle', S1, 'fx-s1-terminal', r => {
    r.sessions[0].session.prerequisites.push(ids.session('fx-s2-images'));
  }),
  broken('session without challenges', 'empty-session', S1, 'fx-s1-terminal', r => {
    r.sessions[0].session.challengeIds = [];
  }),
  broken('test before teach', 'teach-before-test', S1, 'fx-ch-ls', r => {
    r.sessions[0].challenges[0].testsConceptIds.push(ids.concept('fx-c-image-tags'));
  }),
  broken('mistake concept not taught', 'teach-before-test', S2, 'fx-ch-port', r => {
    r.sessions[1].session.conceptIds = [ids.concept('fx-c-image-tags')];
  }),
  broken('copyable command on all interfaces', 'unsafe-copyable', S2, 'fx-s2-images', r => {
    r.sessions[1].session.parts.teach = [
      { kind: 'code', lines: ['docker run -d -p 8080:80 nginx:1.27'], copyable: true },
    ];
  }),
  broken('corrected version uses :latest', 'unsafe-copyable', S2, 'fx-ch-tag', r => {
    risky(r, 'fx-ch-tag').corrected.lines = ['docker run -d -p 127.0.0.1:8080:80 nginx:latest'];
  }),
  broken('typed fix without test table', 'missing-test-table', S2, 'fx-ch-tag', r => {
    r.cases = {};
  }),
  broken(
    'complete track with a missing session',
    'session-count',
    'tracks/track-1/index.ts',
    'fixture',
    r => {
      r.track.sessionOrder.push(ids.session('fx-s3-unwritten'));
    }
  ),
  broken(
    'complete track with one correct suggestion',
    'correct-count',
    'tracks/track-1/index.ts',
    'fixture',
    r => {
      r.sessions[1].challenges = r.sessions[1].challenges.filter(c => c.id !== 'fx-ch-ps');
      r.sessions[1].session.challengeIds = r.sessions[1].session.challengeIds.filter(
        c => c !== 'fx-ch-ps'
      );
    }
  ),
];
