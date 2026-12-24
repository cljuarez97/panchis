import { cardLook, deck, initialPairs, tapCard } from '@/domain/pairs';
import { initialSession, isFarewell, sessionReducer, sessions, sessionView } from '@/domain/sessions';

const now = new Date(2026, 11, 23, 10);

describe.each(sessions.map(s => [s.id, s] as const))('session %s', (_id, session) => {
  const reduce = sessionReducer(session);
  test('can be finished without answering anything', () => {
    let state = initialSession;
    for (let i = 0; i <= session.steps.length; i++) state = reduce(state, { type: 'next' });
    expect(isFarewell(session, state)).toBe(true);
    expect(reduce(state, { type: 'next' })).toBe(state);
  });
  test('moderate support shows at most two ideas and mild support reveals more on request', () => {
    session.steps.forEach((step, i) => {
      const state = { step: i + 1, help: 0 as const, picked: null };
      const moderate = sessionView(session, state, 'moderado', 'Rosa', now);
      expect(moderate.ideas.length).toBeGreaterThan(0);
      expect(moderate.ideas.length).toBeLessThanOrEqual(2);
      const mild = sessionView(session, state, 'leve', 'Rosa', now);
      expect(mild.ideas).toEqual([]);
      expect(sessionView(session, { ...state, help: 1 }, 'leve', 'Rosa', now).line).toBe(step.clue);
      expect(sessionView(session, { ...state, help: 2 }, 'leve', 'Rosa', now).ideas).toEqual([...step.ideas, ...(step.more ?? [])]);
    });
  });
  test('never says that an answer is wrong or asks to remember', () => {
    expect(JSON.stringify(session).replace(session.prep, '')).not.toMatch(/incorrect|error|mal hecho|fall(o|aste)|te acuerdas|recuerdas/i);
  });
});

test('session ids are unique', () => {
  expect(new Set(sessions.map(s => s.id)).size).toBe(sessions.length);
});
test('pairs: a different card becomes the new choice and the match is marked', () => {
  let state = tapCard(initialPairs, 0);
  expect(cardLook(state, 5)).toBe('near');
  state = tapCard(state, 1);
  expect(state).toEqual({ chosen: 1, joined: [] });
  state = tapCard(state, 3);
  expect(state).toEqual({ chosen: null, joined: ['Sol'] });
  expect(tapCard(state, 1)).toBe(state);
  expect(deck).toHaveLength(6);
});
