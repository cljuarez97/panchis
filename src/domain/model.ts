import { z } from 'zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const supportSchema = z.enum(['leve', 'moderado']);
export const moodSchema = z.enum(['alegria', 'calma', 'tristeza', 'inquietud', 'enfado']);
export const levelSchema = z.enum(['bien', 'regular', 'mal']);
export const carerStateSchema = z.enum(['bien', 'cansancio', 'desborde']);
export const fitSchema = z.enum(['facil', 'adecuada', 'dificil']);
export const textSizeSchema = z.enum(['normal', 'grande']);
export const kindSchema = z.enum(['medicacion', 'comida', 'actividad']);

export const profileSchema = z.object({
  personName: z.string().trim().min(1, 'Escribe el nombre de la persona.').max(40),
  carerName: z.string().trim().min(1, 'Escribe tu nombre.').max(40),
  carerPhone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Escribe un teléfono válido, con 7 cifras o más.'),
  emergencyNumber: z.string().trim().regex(/^\d{2,6}$/, 'Escribe el número de emergencias de tu país.'),
  pin: z.string().regex(/^\d{4}$/, 'El PIN debe tener 4 cifras.'),
  support: supportSchema,
  // Fields added after the first release need a default, or data saved before them would be rejected.
  textSize: textSizeSchema.default('normal'),
});

export const routineItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Escribe un nombre.').max(60),
  kind: kindSchema,
  minutes: z.number().int().min(0).max(1439),
});

export const wellbeingSchema = z.object({
  date: day,
  mood: moodSchema,
  sleep: levelSchema,
  appetite: levelSchema,
  suddenConfusion: z.boolean(),
});

export const photoIdSchema = z.string().regex(/^[a-z0-9-]{1,40}$/);
export const personSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Escribe su nombre.').max(40),
  about: z.string().trim().min(1, 'Escribe quién es.').max(120),
  photoId: photoIdSchema.nullable(),
});
export const memorySchema = z.object({ id: z.string().min(1), date: day, text: z.string().trim().min(1).max(280), hidden: z.boolean() });
export const remindersSchema = z.object({ diary: z.boolean(), diaryTime: z.number().int().min(0).max(1439), memory: z.boolean(), routine: z.boolean() });
export const voiceSchema = z.object({ style: z.enum(['alegre', 'serena']), id: z.string().max(300).nullable() });
const defaultVoice = { style: 'alegre' as const, id: null };
const defaultReminders = { diary: true, diaryTime: 19 * 60, memory: true, routine: false };

export const appDataSchema = z.object({
  version: z.literal(1),
  profile: profileSchema.nullable(),
  routine: z.array(routineItemSchema),
  routineLog: z.array(z.object({ itemId: z.string(), date: day, minutes: z.number() })),
  wellbeing: z.array(wellbeingSchema),
  carerChecks: z.array(z.object({ date: day, state: carerStateSchema })),
  sessions: z.array(z.object({ id: z.string(), sessionId: z.string(), date: day, mood: moodSchema.nullable(), fit: fitSchema.nullable() })),
  message: z.string().max(80),
  lastBackup: day.nullable().default(null),
  memories: z.array(memorySchema).default([]),
  album: z.array(personSchema).default([]),
  reminders: remindersSchema.default(defaultReminders),
  voice: voiceSchema.default(defaultVoice),
});

export type Support = z.infer<typeof supportSchema>;
export type Mood = z.infer<typeof moodSchema>;
export type Level = z.infer<typeof levelSchema>;
export type CarerState = z.infer<typeof carerStateSchema>;
export type Fit = z.infer<typeof fitSchema>;
export type TextSize = z.infer<typeof textSizeSchema>;
export type RoutineKind = z.infer<typeof kindSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type RoutineItem = z.infer<typeof routineItemSchema>;
export type Wellbeing = z.infer<typeof wellbeingSchema>;
export type Person = z.infer<typeof personSchema>;
export type Memory = z.infer<typeof memorySchema>;
export type Reminders = z.infer<typeof remindersSchema>;
export type VoiceSettings = z.infer<typeof voiceSchema>;
export type VoiceStyle = VoiceSettings['style'];
export type AppData = z.infer<typeof appDataSchema>;

export const moodLabels: Record<Mood, string> = { alegria: 'Alegría', calma: 'Calma', tristeza: 'Tristeza', inquietud: 'Inquietud', enfado: 'Enfado' };
export const levelLabels: Record<Level, string> = { bien: 'Bien', regular: 'Regular', mal: 'Mal' };
export const carerLabels: Record<CarerState, string> = { bien: 'Bien', cansancio: 'Con cansancio', desborde: 'No puedo más' };
export const fitLabels: Record<Fit, string> = { facil: 'Muy fácil', adecuada: 'Adecuada', dificil: 'Muy difícil' };
export const kindLabels: Record<RoutineKind, string> = { medicacion: 'Medicación', comida: 'Comida', actividad: 'Actividad' };

export const emptyData: AppData = {
  version: 1, profile: null, routine: [], routineLog: [], wellbeing: [], carerChecks: [], sessions: [], message: '', lastBackup: null, memories: [], album: [], reminders: defaultReminders, voice: defaultVoice,
};
