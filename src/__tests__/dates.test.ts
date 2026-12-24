import { addDays, dateKey, momentOf, parseTime, weekStart } from '@/domain/dates';

test('dateKey uses the local day even just before midnight', () => {
  expect(dateKey(new Date(2026, 11, 23, 23, 59))).toBe('2026-12-23');
});
test('addDays crosses months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
});
test('weeks start on Monday', () => {
  expect(weekStart('2026-12-23')).toBe('2026-12-21');
  expect(weekStart('2026-12-27')).toBe('2026-12-21');
  expect(weekStart('2026-12-21')).toBe('2026-12-21');
});
test.each([[359, 'noche'], [360, 'manana'], [720, 'comida'], [960, 'tarde'], [1199, 'tarde'], [1200, 'noche']])('minute %i is %s', (m, moment) => {
  expect(momentOf(m)).toBe(moment);
});
test('parseTime rejects impossible times', () => {
  expect(parseTime('14:30')).toBe(870);
  for (const bad of ['24:00', '9:60', '9', 'abc', '']) expect(parseTime(bad)).toBeNull();
});
