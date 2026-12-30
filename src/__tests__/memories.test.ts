import { addDays } from '@/domain/dates';
import { memoryButton, memoryCards, memoryOfDay, promptFor, prompts } from '@/domain/memories';
import type { Memory, Person } from '@/domain/model';
import { reducer } from '@/domain/reducer';

import { data } from './fixtures';

const today = '2026-12-30';
const memory = (ago: number, over: Partial<Memory> = {}): Memory => ({ id: `m${ago}`, date: addDays(today, -ago), text: `Recuerdo ${ago}`, hidden: false, ...over });
const person = (id: string): Person => ({ id, name: `Persona ${id}`, about: 'Su nieto.', photoId: `foto-${id}` });
const at = (hour: number, minute = 0) => new Date(2026, 11, 30, hour, minute);

test('the question changes every day and none is left out', () => {
  expect(new Set(prompts.map((_, i) => promptFor(addDays(today, i)))).size).toBe(prompts.length);
});
test('a memory comes back after spaced intervals, the oldest first', () => {
  expect(memoryOfDay(data({ memories: [memory(30), memory(7), memory(5)] }), today)?.id).toBe('m30');
  expect(memoryOfDay(data({ memories: [memory(5), memory(1)] }), today)?.id).toBe('m1');
});
test('there is a memory every day even when no interval matches', () => {
  const d = data({ memories: [memory(5), memory(20)] });
  const seen = [0, 1, 2, 3].map(i => memoryOfDay(d, addDays(today, i))?.id);
  expect(seen).not.toContain(undefined);
  expect(new Set(seen).size).toBe(2);
});
test('hidden memories never reach the person', () => {
  const d = data({ memories: [memory(7, { hidden: true }), memory(0, { hidden: true })] });
  expect(memoryOfDay(d, today)).toBeNull();
  expect(memoryCards(d, today)).toEqual([]);
});
test('every card gives the answer: name and phrase, or date and text', () => {
  const d = data({ memories: [memory(400), memory(7), memory(1), memory(0)], album: [person('a')] });
  expect(memoryCards(d, today).map(c => [c.title, c.line])).toEqual([
    ['El 23 de diciembre usted contó', 'Recuerdo 7'],
    ['Persona a', 'Su nieto.'],
    ['Hoy usted contó', 'Recuerdo 0'],
    ['Ayer usted contó', 'Recuerdo 1'],
    ['El 25 de noviembre de 2025 usted contó', 'Recuerdo 400'],
  ]);
});
test('home offers one thing: tell a memory at its time, and otherwise see them', () => {
  expect(memoryButton(data(), at(18, 59))).toBeNull();
  expect(memoryButton(data(), at(19))?.path).toBe('/recuerdo');
  expect(memoryButton(data({ memories: [memory(1)] }), at(10))?.path).toBe('/recuerdos');
  expect(memoryButton(data({ memories: [memory(1)] }), at(19))?.path).toBe('/recuerdo');
  expect(memoryButton(data({ memories: [memory(0)] }), at(19))?.path).toBe('/recuerdos');
});
test('the carer can hide, show and delete a memory, and remove a person', () => {
  let d = data({ memories: [memory(1)], album: [person('a'), person('b')] });
  d = reducer(d, { type: 'hideMemory', id: 'm1', hidden: true });
  expect(d.memories[0].hidden).toBe(true);
  d = reducer(d, { type: 'hideMemory', id: 'm1', hidden: false });
  expect(d.memories[0].hidden).toBe(false);
  expect(reducer(d, { type: 'removeMemory', id: 'm1' }).memories).toEqual([]);
  expect(reducer(d, { type: 'removePerson', id: 'a' }).album.map(p => p.id)).toEqual(['b']);
});
