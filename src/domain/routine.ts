import { dateKey, minutesOf, momentOf, weekday, type Moment } from './dates';
import type { AppData, RoutineItem } from './model';

export type RoutineStatus = 'hecha' | 'proxima' | 'ahora' | 'atrasada';
export const GRACE_MINUTES = 30;

export function routineStatus(item: RoutineItem, log: AppData['routineLog'], now: Date): RoutineStatus {
  const today = dateKey(now);
  if (log.some(l => l.itemId === item.id && l.date === today)) return 'hecha';
  const late = minutesOf(now) - item.minutes;
  if (late < 0) return 'proxima';
  return late < GRACE_MINUTES ? 'ahora' : 'atrasada';
}

const greetings: Record<Moment, string> = { manana: 'Buenos días', comida: 'Buenas tardes', tarde: 'Buenas tardes', noche: 'Es de noche' };
const parts: Record<Moment, string> = { manana: 'por la mañana', comida: 'a mediodía', tarde: 'por la tarde', noche: 'por la noche' };

/** What the person sees at home. Medication is never shown: only the carer handles and confirms it. */
export function homeText(data: AppData, now: Date): { moment: Moment; title: string; line: string } {
  const moment = momentOf(minutesOf(now));
  if (moment === 'noche') return { moment, title: greetings.noche, line: 'Estás en casa. Puedes descansar.' };
  const current = data.routine.find(i => i.kind !== 'medicacion' && routineStatus(i, data.routineLog, now) === 'ahora');
  if (current) return { moment, title: current.name, line: 'Es un buen momento.' };
  return {
    moment,
    title: `${greetings[moment]}, ${data.profile?.personName ?? ''}`,
    line: data.message || `Es ${weekday(now)} ${parts[moment]}. Estás en casa.`,
  };
}
