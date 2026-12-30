import { memoryCards, promptClue, prompts } from '@/domain/memories';
import { cheers } from '@/domain/voice';
import { initialPairs, pairsText } from '@/domain/pairs';
import { reminderPlan } from '@/domain/reminders';
import { homeText } from '@/domain/routine';
import { initialSession, sessions, sessionView } from '@/domain/sessions';

import { data } from './fixtures';

// \b does not treat accented letters as part of a word, so the limits are spelled out.
const informal = /(?<![\p{L}])(tú|tu|tus|te|ti|contigo|vos|tuy[oa]s?|estás|puedes|tienes|quieres|crees|piensa|pensá|toca|tocá|mira|fíjate|fijate|\p{L}+rías)(?![\p{L}])/iu;

const now = (hour: number) => new Date(2026, 11, 23, hour);
const told = data({ memories: ['2025-01-02', '2026-12-22', '2026-12-23'].map(date => ({ id: date, date, text: 'Fui al mercado', hidden: false })), reminders: { diary: true, diaryTime: 1140, memory: true, routine: true } });
const spoken: string[] = [
  ...cheers, ...prompts, promptClue, ...memoryCards(told, '2026-12-23').map(c => c.title), ...reminderPlan(told, '2026-12-23').flatMap(r => [r.title, r.body]),
  ...[2, 9, 13, 17].flatMap(h => Object.values(homeText(data(), now(h)))),
  ...[initialPairs, { chosen: 0, joined: [] }, { chosen: null, joined: ['Flor', 'Sol', 'Casa'] as ('Flor' | 'Sol' | 'Casa')[] }].flatMap(s => Object.values(pairsText(s))),
  ...sessions.flatMap(session => [0, session.steps.length + 1].flatMap(step => {
    const view = sessionView(session, { ...initialSession, step }, 'leve', 'Rosa', now(9));
    return [view.title, view.line];
  })),
  ...sessions.flatMap(s => s.steps.flatMap(({ title, ask, clue, ideas, more = [], talk, full = '' }) => [title, ask, clue, full, ...ideas, ...more, ...talk])),
];

test('the check detects informal address', () => {
  for (const text of ['¿Qué te gusta?', 'Estás en casa', '¿Cómo lo terminarías?', 'Piensa en algo', 'Tu casa']) expect(text).toMatch(informal);
});
test('the person is always addressed as usted', () => {
  // "Una se toca con teclas" describes the marimba; it is not an instruction.
  expect(spoken.filter(text => informal.test(text.replace('se toca', '')))).toEqual([]);
});
