import { addDays, longDate, parseKey, weekStart } from './dates';
import { carerLabels, levelLabels, moodLabels, type AppData, type Fit, type Mood, type Support } from './model';

export type Notice = { id: string; level: 'urgente' | 'consultar' | 'cuidado'; title: string; text: string };

/**
 * Counts that trigger a notice. They only suggest talking to a professional; they do not diagnose.
 * PENDING CLINICAL REVIEW: chosen by the development team, not taken from a validated scale.
 */
export const thresholds = {
  lowMood: { days: 14, count: 5 },
  badSleep: { days: 7, count: 4 },
  badAppetite: { days: 7, count: 3 },
  carerOverload: { days: 7, count: 2 },
} as const;

const within = <T extends { date: string }>(list: T[], today: string, days: number) => {
  const from = addDays(today, 1 - days);
  return list.filter(e => e.date >= from && e.date <= today);
};
const hardMoods: Mood[] = ['tristeza', 'inquietud', 'enfado'];

export function notices(data: AppData, today: string): Notice[] {
  const found: Notice[] = [];
  const reached = <T extends { date: string }>(list: T[], rule: { days: number; count: number }, test: (e: T) => boolean) =>
    within(list, today, rule.days).filter(test).length >= rule.count;

  if (within(data.wellbeing, today, 2).some(e => e.suddenConfusion))
    found.push({ id: 'confusion', level: 'urgente', title: 'Confusión repentina', text: 'Un cambio brusco en horas o días puede tener una causa que necesita tratamiento. Pide atención médica hoy mismo.' });
  if (reached(data.wellbeing, thresholds.lowMood, e => hardMoods.includes(e.mood)))
    found.push({ id: 'animo', level: 'consultar', title: 'Varios días de malestar', text: 'Coméntalo con su médico. La tristeza o la inquietud que se mantienen se pueden tratar.' });
  if (reached(data.wellbeing, thresholds.badSleep, e => e.sleep === 'mal'))
    found.push({ id: 'sueno', level: 'consultar', title: 'Duerme mal a menudo', text: 'Anota horarios y siestas, y coméntalo con su médico.' });
  if (reached(data.wellbeing, thresholds.badAppetite, e => e.appetite === 'mal'))
    found.push({ id: 'apetito', level: 'consultar', title: 'Come poco', text: 'Consulta con su médico, sobre todo si también bebe poco o pierde peso.' });
  if (reached(data.carerChecks, thresholds.carerOverload, e => e.state === 'desborde'))
    found.push({ id: 'cuidador', level: 'cuidado', title: 'Tú también necesitas apoyo', text: 'Llevas varios días sin poder más. Pide relevo a alguien de confianza y cuéntaselo a tu médico.' });
  return found;
}

export const WEEKLY_GOAL = 2;
export const sessionsThisWeek = (data: AppData, today: string) => data.sessions.filter(s => s.date >= weekStart(today) && s.date <= today).length;

export function fitAdvice(fit: Fit, support: Support): string {
  if (fit === 'adecuada') return 'Mantén este apoyo.';
  if (fit === 'facil') return support === 'moderado' ? 'Prueba el apoyo leve la próxima vez.' : 'Prueba otro tema y alarga la conversación.';
  return support === 'leve' ? 'Prueba el apoyo moderado la próxima vez.' : 'Prueba menos actividades o un rato libre.';
}

const tally = <K extends string>(values: K[], labels: Record<K, string>) =>
  (Object.keys(labels) as K[]).map(k => [labels[k], values.filter(v => v === k).length] as const).filter(([, n]) => n > 0).map(([l, n]) => `${l} ${n}`).join(', ') || 'sin registros';

/** Plain-text summary to take to an appointment. Phone and PIN are left out on purpose. */
export function report(data: AppData, today: string, days = 30): string {
  const entries = within(data.wellbeing, today, days);
  const sessions = within(data.sessions, today, days);
  const confusion = entries.filter(e => e.suddenConfusion).map(e => longDate(parseKey(e.date)));
  return [
    `Resumen de ${data.profile?.personName ?? ''}, últimos ${days} días`,
    `Hasta el ${longDate(parseKey(today))}`,
    `Días anotados: ${entries.length}`,
    `Ánimo (días): ${tally(entries.map(e => e.mood), moodLabels)}`,
    `Sueño (días): ${tally(entries.map(e => e.sleep), levelLabels)}`,
    `Apetito (días): ${tally(entries.map(e => e.appetite), levelLabels)}`,
    `Confusión repentina: ${confusion.join(', ') || 'no se anotó'}`,
    `Sesiones de estimulación: ${sessions.length}`,
    `Quien cuida (días): ${tally(within(data.carerChecks, today, days).map(c => c.state), carerLabels)}`,
    'Observaciones de quien cuida. No es un diagnóstico.',
  ].join('\n');
}
