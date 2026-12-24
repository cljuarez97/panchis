import { addDays } from '@/domain/dates';
import { fitAdvice, notices, report, sessionsThisWeek } from '@/domain/wellbeing';

import { data, day } from './fixtures';

const today = '2026-12-23';
const ids = (d: ReturnType<typeof data>) => notices(d, today).map(n => n.id);
const days = (n: number, over: Parameters<typeof day>[1]) => Array.from({ length: n }, (_, i) => day(addDays(today, -i), over));

test('no records means no notices', () => expect(ids(data())).toEqual([]));
test('sudden confusion is urgent today and yesterday, not later', () => {
  expect(notices(data({ wellbeing: [day(today, { suddenConfusion: true })] }), today)[0].level).toBe('urgente');
  expect(ids(data({ wellbeing: [day('2026-12-22', { suddenConfusion: true })] }))).toEqual(['confusion']);
  expect(ids(data({ wellbeing: [day('2026-12-21', { suddenConfusion: true })] }))).toEqual([]);
});
test('low mood needs five days within fourteen', () => {
  expect(ids(data({ wellbeing: days(4, { mood: 'tristeza' }) }))).toEqual([]);
  expect(ids(data({ wellbeing: days(5, { mood: 'tristeza' }) }))).toEqual(['animo']);
  expect(ids(data({ wellbeing: days(5, { mood: 'tristeza' }).map(e => ({ ...e, date: addDays(e.date, -14) })) }))).toEqual([]);
});
test('sleep, appetite and carer overload have their own notices', () => {
  expect(ids(data({ wellbeing: days(4, { sleep: 'mal' }) }))).toEqual(['sueno']);
  expect(ids(data({ wellbeing: days(3, { appetite: 'mal' }) }))).toEqual(['apetito']);
  expect(ids(data({ carerChecks: [{ date: today, state: 'desborde' }, { date: '2026-12-20', state: 'desborde' }] }))).toEqual(['cuidador']);
});
test('sessions are counted from Monday', () => {
  const s = (date: string) => ({ id: date, sessionId: 'cafe', date, mood: null, fit: null });
  expect(sessionsThisWeek(data({ sessions: [s('2026-12-20'), s('2026-12-21'), s(today)] }), today)).toBe(2);
});
test('advice moves between levels of support', () => {
  expect(fitAdvice('dificil', 'leve')).toContain('moderado');
  expect(fitAdvice('facil', 'moderado')).toContain('leve');
});
test('the report leaves out the phone and the PIN', () => {
  const text = report(data({ wellbeing: days(2, { mood: 'tristeza' }) }), today);
  expect(text).toContain('Tristeza 2');
  expect(text).not.toContain('1234');
  expect(text).not.toContain('55 0000');
});
