export type Moment = 'manana' | 'comida' | 'tarde' | 'noche';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day. Never use toISOString() here: it would shift the day near midnight. */
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (key: string, days: number) => {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
};

export const weekStart = (key: string) => addDays(key, -((parseKey(key).getDay() + 6) % 7));

export const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

export const momentOf = (minutes: number): Moment => {
  if (minutes < 6 * 60 || minutes >= 20 * 60) return 'noche';
  if (minutes < 12 * 60) return 'manana';
  return minutes < 16 * 60 ? 'comida' : 'tarde';
};

export const formatTime = (minutes: number) => `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;

export const parseTime = (text: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
};

export const weekday = (d: Date) => DAYS[d.getDay()];
export const longDate = (d: Date) => `${weekday(d)} ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
