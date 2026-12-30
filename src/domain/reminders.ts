import { memoryCards } from './memories';
import type { AppData } from './model';

export type ReminderPath = '/' | '/recuerdo' | '/recuerdos';
export type Reminder = { id: string; minutes: number; title: string; body: string; path: ReminderPath };

const MEMORY_TIME = 10 * 60;

/**
 * Daily notices for the device of the person. Anyone can read them on a locked screen, so they never
 * include memories, health details or medication.
 */
export function reminderPlan(data: AppData, today: string): Reminder[] {
  if (!data.profile) return [];
  const { diary, diaryTime, memory, routine } = data.reminders;
  const plan: Reminder[] = [];
  if (diary) plan.push({ id: 'diario', minutes: diaryTime, title: 'Su recuerdo de hoy', body: '¿Qué momento quiere guardar? Toque aquí para contarlo.', path: '/recuerdo' });
  if (memory && memoryCards(data, today).length > 0) plan.push({ id: 'recuerdo', minutes: MEMORY_TIME, title: 'Un recuerdo para usted', body: 'Toque aquí para verlo.', path: '/recuerdos' });
  if (routine)
    for (const item of data.routine) if (item.kind !== 'medicacion') plan.push({ id: `rutina-${item.id}`, minutes: item.minutes, title: item.name, body: 'Es un buen momento.', path: '/' });
  return plan;
}

const escape = (text: string) => text.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
const two = (n: number) => String(n).padStart(2, '0');

/** Calendar file with one daily event per notice, for phones where the app cannot schedule its own. Times are local. */
export function calendarFile(plan: Reminder[], today: string, now: Date): string {
  const day = today.replaceAll('-', '');
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const events = plan.flatMap(r => [
    'BEGIN:VEVENT', `UID:${r.id}@panchis`, `DTSTAMP:${stamp}`,
    `DTSTART:${day}T${two(Math.floor(r.minutes / 60))}${two(r.minutes % 60)}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'TRANSP:TRANSPARENT',
    `SUMMARY:${escape(r.title)}`, 'DESCRIPTION:Abra Panchis desde su icono.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(r.title)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Panchis//ES', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
