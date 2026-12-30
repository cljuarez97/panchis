import { emptyData, type AppData, type CarerState, type Fit, type Memory, type Mood, type Person, type Profile, type Reminders, type RoutineItem, type VoiceSettings, type Wellbeing } from './model';

export type Action =
  | { type: 'load'; data: AppData }
  | { type: 'saveProfile'; profile: Profile }
  | { type: 'addRoutine'; item: RoutineItem }
  | { type: 'removeRoutine'; id: string }
  | { type: 'toggleRoutine'; id: string; date: string; minutes: number }
  | { type: 'setMessage'; message: string }
  | { type: 'saveWellbeing'; entry: Wellbeing }
  | { type: 'saveCarerCheck'; date: string; state: CarerState }
  | { type: 'completeSession'; id: string; sessionId: string; date: string }
  | { type: 'rateSession'; id: string; mood: Mood; fit: Fit }
  | { type: 'backedUp'; date: string }
  | { type: 'addMemory'; memory: Memory }
  | { type: 'hideMemory'; id: string; hidden: boolean }
  | { type: 'removeMemory'; id: string }
  | { type: 'addPerson'; person: Person }
  | { type: 'removePerson'; id: string }
  | { type: 'setReminders'; reminders: Reminders }
  | { type: 'setVoice'; voice: VoiceSettings }
  | { type: 'eraseAll' };

const byDate = (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date);
const upsertDay = <T extends { date: string }>(list: T[], entry: T) => [...list.filter(e => e.date !== entry.date), entry].sort(byDate);

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'load':
      return action.data;
    case 'saveProfile':
      return { ...data, profile: action.profile };
    case 'addRoutine':
      return { ...data, routine: [...data.routine, action.item].sort((a, b) => a.minutes - b.minutes) };
    case 'removeRoutine':
      return { ...data, routine: data.routine.filter(i => i.id !== action.id), routineLog: data.routineLog.filter(l => l.itemId !== action.id) };
    case 'toggleRoutine': {
      const isEntry = (l: AppData['routineLog'][number]) => l.itemId === action.id && l.date === action.date;
      return {
        ...data,
        routineLog: data.routineLog.some(isEntry)
          ? data.routineLog.filter(l => !isEntry(l))
          : [...data.routineLog, { itemId: action.id, date: action.date, minutes: action.minutes }],
      };
    }
    case 'setMessage':
      return { ...data, message: action.message.trim().slice(0, 80) };
    case 'saveWellbeing':
      return { ...data, wellbeing: upsertDay(data.wellbeing, action.entry) };
    case 'saveCarerCheck':
      return { ...data, carerChecks: upsertDay(data.carerChecks, { date: action.date, state: action.state }) };
    case 'completeSession':
      if (data.sessions.some(s => s.id === action.id)) return data;
      return { ...data, sessions: [...data.sessions, { id: action.id, sessionId: action.sessionId, date: action.date, mood: null, fit: null }] };
    case 'rateSession':
      return { ...data, sessions: data.sessions.map(s => (s.id === action.id ? { ...s, mood: action.mood, fit: action.fit } : s)) };
    case 'backedUp':
      return { ...data, lastBackup: action.date };
    case 'addMemory':
      return { ...data, memories: [...data.memories, action.memory] };
    case 'hideMemory':
      return { ...data, memories: data.memories.map(m => (m.id === action.id ? { ...m, hidden: action.hidden } : m)) };
    case 'removeMemory':
      return { ...data, memories: data.memories.filter(m => m.id !== action.id) };
    case 'addPerson':
      return { ...data, album: [...data.album, action.person] };
    case 'removePerson':
      return { ...data, album: data.album.filter(p => p.id !== action.id) };
    case 'setReminders':
      return { ...data, reminders: action.reminders };
    case 'setVoice':
      return { ...data, voice: action.voice };
    case 'eraseAll':
      return { ...emptyData };
  }
}
