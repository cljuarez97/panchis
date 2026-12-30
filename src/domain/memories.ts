import { addDays, longDate, minutesOf, parseKey, dateKey } from './dates';
import type { AppData, Memory } from './model';

export const MEMORY_MAX = 280;
export const ALBUM_MAX = 40;

/** Open questions with no right answer. None of them needs today to be remembered. */
export const prompts = [
  '¿Qué momento importante quiere guardar?',
  '¿Qué le alegró el corazón?',
  '¿A quién le gustaría recordar hoy?',
  '¿Qué ha hecho que le dé orgullo?',
  '¿Qué lugar le trae buenos recuerdos?',
  '¿Qué consejo le gustaría dejar escrito?',
  '¿Qué celebración recuerda con cariño?',
];
export const promptClue = 'Puede ser de hoy o de hace muchos años. Escriba o dicte con el micrófono del teclado.';

const dayNumber = (key: string) => Math.round(parseKey(key).getTime() / 86_400_000);
const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);

export const promptFor = (today: string) => prompts[dayNumber(today) % prompts.length];
export const toldToday = (data: AppData, today: string) => data.memories.some(m => m.date === today);
export const askNow = (data: AppData, now: Date) => minutesOf(now) >= data.reminders.diaryTime && !toldToday(data, dateKey(now));

/** Days after which a memory comes back, spaced further apart each time. */
const RETURNS = [365, 180, 90, 30, 14, 7, 3, 1];

export function memoryOfDay(data: AppData, today: string): Memory | null {
  const past = data.memories.filter(m => !m.hidden && m.date < today);
  if (past.length === 0) return null;
  for (const days of RETURNS) {
    const found = past.find(m => m.date === addDays(today, -days));
    if (found) return found;
  }
  return past[dayNumber(today) % past.length];
}

export type MemoryCard = { key: string; title: string; line: string; photoId: string | null };

const told = (memory: Memory, today: string) => {
  const age = daysBetween(memory.date, today);
  if (age === 0) return 'Hoy usted contó';
  if (age === 1) return 'Ayer usted contó';
  const date = parseKey(memory.date);
  const year = memory.date.slice(0, 4) === today.slice(0, 4) ? '' : ` de ${date.getFullYear()}`;
  return `El ${longDate(date).split(' ').slice(1).join(' ')}${year} usted contó`;
};

/** The memory of the day first, then people and memories in turns. Names are always given, never asked. */
export function memoryCards(data: AppData, today: string): MemoryCard[] {
  const card = (m: Memory): MemoryCard => ({ key: m.id, title: told(m, today), line: m.text, photoId: null });
  const first = memoryOfDay(data, today);
  const others = data.memories.filter(m => !m.hidden && m !== first).reverse().map(card);
  const people = data.album.map((p): MemoryCard => ({ key: p.id, title: p.name, line: p.about, photoId: p.photoId }));
  const cards = first ? [card(first)] : [];
  for (let i = 0; i < Math.max(people.length, others.length); i++) cards.push(...people.slice(i, i + 1), ...others.slice(i, i + 1));
  return cards;
}

/** One single button on the home screen, so there is never a choice between two similar things. */
export function memoryButton(data: AppData, now: Date): { label: string; path: '/recuerdo' | '/recuerdos' } | null {
  if (askNow(data, now)) return { label: 'Contar un recuerdo', path: '/recuerdo' };
  return memoryCards(data, dateKey(now)).length > 0 ? { label: 'Mis recuerdos', path: '/recuerdos' } : null;
}
