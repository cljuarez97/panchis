import { emptyData } from '@/domain/model';
import { calendarFile, reminderPlan } from '@/domain/reminders';

import { data } from './fixtures';

const today = '2026-12-30';
const full = data({
  memories: [{ id: 'm', date: '2026-12-29', text: 'Mi boda en Antigua', hidden: false }],
  routine: [{ id: 'a', name: 'Hora de almorzar', kind: 'comida', minutes: 750 }, { id: 'b', name: 'Donepezilo', kind: 'medicacion', minutes: 480 }],
  reminders: { diary: true, diaryTime: 1140, memory: true, routine: true },
});

test('the daily question is on from the start', () => {
  expect(reminderPlan(data(), today).map(r => [r.id, r.minutes, r.path])).toEqual([['diario', 1140, '/recuerdo']]);
});
test('nothing is announced before setup or when everything is off', () => {
  expect(reminderPlan(emptyData, today)).toEqual([]);
  expect(reminderPlan({ ...full, reminders: { diary: false, diaryTime: 1140, memory: false, routine: false } }, today)).toEqual([]);
});
test('notices never show medication or the content of a memory', () => {
  const plan = reminderPlan(full, today);
  expect(plan.map(r => r.id)).toEqual(['diario', 'recuerdo', 'rutina-a']);
  expect(JSON.stringify(plan)).not.toMatch(/Donepezilo|boda|Rosa/);
});
test('the calendar repeats every day at the local time, with an alarm', () => {
  const file = calendarFile(reminderPlan(data(), today), today, new Date('2026-12-30T18:05:09.123Z'));
  expect(file.split('\r\n')).toEqual(expect.arrayContaining(['DTSTAMP:20261230T180509Z', 'DTSTART:20261230T190000', 'RRULE:FREQ=DAILY', 'BEGIN:VALARM', 'TRIGGER:PT0S', 'UID:diario@panchis']));
  expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
});
test('special characters do not break the calendar', () => {
  const file = calendarFile([{ id: 'x', minutes: 5, title: 'Café, pan; y\nmás', body: '', path: '/' }], today, new Date());
  expect(file).toContain('SUMMARY:Café\\, pan\\; y\\nmás');
  expect(file).toContain('DTSTART:20261230T000500');
});
