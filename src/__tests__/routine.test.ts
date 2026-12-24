import type { RoutineItem } from '@/domain/model';
import { homeText, routineStatus } from '@/domain/routine';

import { data } from './fixtures';

const at = (h: number, m = 0) => new Date(2026, 11, 23, h, m);
const lunch: RoutineItem = { id: 'a', name: 'Hora de comer', kind: 'comida', minutes: 14 * 60 };
const pill: RoutineItem = { id: 'b', name: 'Pastilla blanca', kind: 'medicacion', minutes: 14 * 60 };

test('status goes from upcoming to due to overdue', () => {
  expect(routineStatus(lunch, [], at(13, 59))).toBe('proxima');
  expect(routineStatus(lunch, [], at(14))).toBe('ahora');
  expect(routineStatus(lunch, [], at(14, 30))).toBe('atrasada');
});
test('a confirmation only counts for its own day', () => {
  expect(routineStatus(lunch, [{ itemId: 'a', date: '2026-12-23', minutes: 845 }], at(15))).toBe('hecha');
  expect(routineStatus(lunch, [{ itemId: 'a', date: '2026-12-22', minutes: 845 }], at(15))).toBe('atrasada');
});
test('the home screen never mentions medication', () => {
  const text = homeText(data({ routine: [pill] }), at(14, 5));
  expect(`${text.title} ${text.line}`).not.toContain('Pastilla');
});
test('the home screen shows what is due now, then the message', () => {
  const d = data({ routine: [pill, lunch], message: 'Luis te llama a las 6.' });
  expect(homeText(d, at(14, 5)).title).toBe('Hora de comer');
  expect(homeText(d, at(10)).line).toBe('Luis te llama a las 6.');
});
test('at night it stays calm and hides messages', () => {
  expect(homeText(data({ message: 'Hola' }), at(2))).toEqual({ moment: 'noche', title: 'Es de noche', line: 'Estás en casa. Puedes descansar.' });
});
