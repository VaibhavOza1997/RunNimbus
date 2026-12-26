// Build-time content validator. See specs/learning-content and design.md "Content schema".
// Message format: `<file> <id>: <rule> - <what to fix>`.
import { copyableProblems } from './copyable';
import type { Challenge, Choice, ConceptId, Registry, SessionFile, SessionId } from './types';

export interface ValidationError {
  file: string;
  id: string;
  rule:
    | 'duplicate-id'
    | 'unknown-reference'
    | 'order-list'
    | 'prerequisite-cycle'
    | 'empty-session'
    | 'teach-before-test'
    | 'unsafe-copyable'
    | 'missing-test-table'
    | 'session-count'
    | 'correct-count'
    | 'choice-set';
  fix: string;
}

export function formatError(e: ValidationError): string {
  return `${e.file} ${e.id}: ${e.rule} - ${e.fix}`;
}

const CONCEPTS_FILE = 'concepts.ts';
const MISTAKES_FILE = 'mistakes.ts';
const TRACK_FILE = 'tracks/track-1/index.ts';

export function validate(registry: Registry): ValidationError[] {
  const errors: ValidationError[] = [];
  const add = (file: string, id: string, rule: ValidationError['rule'], fix: string) =>
    errors.push({ file, id, rule, fix });

  // Unique IDs across every kind of content.
  const seen = new Map<string, string>();
  const claim = (id: string, file: string) => {
    const first = seen.get(id);
    if (first !== undefined)
      add(file, id, 'duplicate-id', `ID already used in ${first}; choose a new ID`);
    else seen.set(id, file);
  };
  registry.concepts.forEach(c => claim(c.id, CONCEPTS_FILE));
  registry.mistakes.forEach(m => claim(m.id, MISTAKES_FILE));
  for (const sf of registry.sessions) {
    claim(sf.session.id, sf.file);
    sf.challenges.forEach(c => claim(c.id, sf.file));
    claim(sf.terminalScript.id, sf.file);
  }

  const conceptIds = new Set<string>(registry.concepts.map(c => c.id));
  const mistakes = new Map(registry.mistakes.map(m => [m.id as string, m]));
  const sessions = new Map(registry.sessions.map(sf => [sf.session.id as string, sf]));

  for (const m of registry.mistakes) {
    if (!conceptIds.has(m.conceptId))
      add(MISTAKES_FILE, m.id, 'unknown-reference', `concept ${m.conceptId} does not exist`);
  }

  // Order list: no duplicates, every written session listed; when complete, every listed session written.
  const order = registry.track.sessionOrder;
  const orderSet = new Set<string>();
  for (const id of order) {
    if (orderSet.has(id))
      add(TRACK_FILE, id, 'order-list', 'session appears twice in sessionOrder');
    orderSet.add(id);
    if (registry.track.status === 'complete' && !sessions.has(id)) {
      add(TRACK_FILE, id, 'order-list', 'listed in sessionOrder but no session file exists');
    }
  }
  for (const sf of registry.sessions) {
    if (!orderSet.has(sf.session.id))
      add(sf.file, sf.session.id, 'order-list', 'add this session to sessionOrder');
  }

  for (const sf of registry.sessions) checkSession(sf);

  // Prerequisite cycles (depth-first search).
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'visiting') {
      const sf = sessions.get(id)!;
      add(sf.file, id, 'prerequisite-cycle', `prerequisites loop: ${[...path, id].join(' -> ')}`);
      return;
    }
    state.set(id, 'visiting');
    for (const pre of sessions.get(id)?.session.prerequisites ?? []) {
      if (sessions.has(pre)) visit(pre, [...path, id]);
    }
    state.set(id, 'done');
  };
  for (const id of sessions.keys()) visit(id, []);

  if (registry.track.status === 'complete') {
    if (registry.sessions.length !== order.length) {
      add(
        TRACK_FILE,
        registry.track.id,
        'session-count',
        `track lists ${order.length} sessions but ${registry.sessions.length} exist`
      );
    }
    const correct = registry.sessions
      .flatMap(sf => sf.challenges)
      .filter(c => c.kind === 'correct').length;
    if (correct < 2) {
      add(
        TRACK_FILE,
        registry.track.id,
        'correct-count',
        `only ${correct} correct suggestion(s); a complete track needs at least 2`
      );
    }
  }
  return errors;

  function checkSession(sf: SessionFile) {
    const s = sf.session;
    if (s.conceptIds.length === 0)
      add(sf.file, s.id, 'empty-session', 'teach at least one concept');
    if (s.challengeIds.length === 0)
      add(sf.file, s.id, 'empty-session', 'add at least one challenge');
    for (const pre of s.prerequisites) {
      if (!sessions.has(pre) && !orderSet.has(pre))
        add(sf.file, s.id, 'unknown-reference', `prerequisite ${pre} does not exist`);
    }
    for (const c of s.conceptIds) {
      if (!conceptIds.has(c))
        add(sf.file, s.id, 'unknown-reference', `concept ${c} does not exist`);
    }
    if (sf.terminalScript.id !== s.parts.practice) {
      add(
        sf.file,
        s.id,
        'unknown-reference',
        `parts.practice ${s.parts.practice} is not this file's terminal script`
      );
    }
    const challengeIds = new Set<string>(sf.challenges.map(c => c.id));
    for (const id of s.challengeIds) {
      if (!challengeIds.has(id))
        add(sf.file, s.id, 'unknown-reference', `challenge ${id} is not defined in this file`);
    }
    for (const block of [...s.parts.teach, ...s.parts.consequence]) {
      if (block.kind === 'code' && block.copyable) {
        for (const p of copyableProblems(block.lines)) add(sf.file, s.id, 'unsafe-copyable', p);
      }
    }
    for (const step of sf.realRunSteps ?? []) {
      for (const p of copyableProblems([step.command]))
        add(sf.file, s.id, 'unsafe-copyable', `"${step.title}" ${p}`);
    }
    const taught = taughtConcepts(s.id);
    for (const c of sf.challenges) checkChallenge(sf, c, taught);
  }

  function checkChallenge(sf: SessionFile, c: Challenge, taught: Set<ConceptId>) {
    if (c.sessionId !== sf.session.id)
      add(sf.file, c.id, 'unknown-reference', `sessionId ${c.sessionId} is not ${sf.session.id}`);
    const tested: ConceptId[] = [...c.testsConceptIds];
    if (c.kind !== 'correct') {
      const mistake = mistakes.get(c.aiSuggestion.mistakeId);
      if (!mistake)
        add(
          sf.file,
          c.id,
          'unknown-reference',
          `mistake ${c.aiSuggestion.mistakeId} does not exist`
        );
      else tested.push(mistake.conceptId);
      if (c.fix.kind === 'typed') {
        const cases = registry.cases[c.id];
        if (!cases || cases.accept.length === 0)
          add(
            sf.file,
            c.id,
            'missing-test-table',
            'add a .cases.ts table with at least one accepted input'
          );
      }
    }
    for (const concept of tested) {
      if (!conceptIds.has(concept))
        add(sf.file, c.id, 'unknown-reference', `concept ${concept} does not exist`);
      else if (!taught.has(concept))
        add(
          sf.file,
          c.id,
          'teach-before-test',
          `concept ${concept} is not taught in this session or its prerequisites`
        );
    }
    for (const p of copyableProblems(c.corrected.lines))
      add(sf.file, c.id, 'unsafe-copyable', `corrected version ${p}`);
    if (c.kind !== 'correct') {
      checkChoices(sf, c.id, 'riskChoices', c.riskChoices);
      if (c.fix.kind === 'tap') checkChoices(sf, c.id, 'fix options', c.fix.options);
    } else if (c.safeChoices) checkChoices(sf, c.id, 'safeChoices', c.safeChoices);
  }

  /** A choice list has 2+ options with unique ids, exactly one right, and feedback only on wrong ones. */
  function checkChoices(sf: SessionFile, id: string, list: string, choices: Choice[]) {
    const right = choices.filter(c => c.isRight).length;
    if (choices.length < 2 || right !== 1)
      add(
        sf.file,
        id,
        'choice-set',
        `${list} needs 2 or more options with exactly one right (${right} right)`
      );
    if (new Set(choices.map(c => c.id)).size !== choices.length)
      add(sf.file, id, 'choice-set', `${list} has a repeated option id`);
    if (choices.some(c => c.isRight && c.feedback))
      add(sf.file, id, 'choice-set', `${list}: feedback is for wrong options only`);
  }

  function taughtConcepts(start: SessionId): Set<ConceptId> {
    const result = new Set<ConceptId>();
    const stack: string[] = [start];
    const visited = new Set<string>();
    while (stack.length) {
      const id = stack.pop()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const sf = sessions.get(id);
      if (!sf) continue;
      sf.session.conceptIds.forEach(c => result.add(c));
      stack.push(...sf.session.prerequisites);
    }
    return result;
  }
}
