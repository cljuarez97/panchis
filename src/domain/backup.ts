import { z } from 'zod';

import { addDays } from './dates';
import { appDataSchema, photoIdSchema, type AppData } from './model';

/** Formats 1 and 2: AES-256-GCM with a key derived from the password by PBKDF2-SHA-256. Format 2 adds photos. Changing any value needs a new format number. */
const ITERATIONS = 600_000;
export const PASSWORD_MIN = 8;
export const MAX_BACKUP_LENGTH = 60_000_000;

const fileSchema = z.object({ app: z.literal('panchis'), format: z.union([z.literal(1), z.literal(2)]), salt: z.string(), iv: z.string(), data: z.string() });

/** JPEG data URLs by photo id. */
export type Photos = Record<string, string>;
const photosSchema = z.record(photoIdSchema, z.string().regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/));

export type BackupProblem = 'file' | 'password';
export type OpenedBackup = { ok: true; data: AppData; photos: Photos } | { ok: false; problem: BackupProblem };

const CHUNK = 0x8000;
const toText = (bytes: Uint8Array) => {
  // With photos there are millions of bytes: too many arguments for a single call.
  let text = '';
  for (let i = 0; i < bytes.length; i += CHUNK) text += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  return btoa(text);
};
const toBytes = (text: string) => Uint8Array.from(atob(text), c => c.charCodeAt(0));

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  // The same accented letter can be typed in two ways; NFKC makes both devices agree.
  const secret = new TextEncoder().encode(password.normalize('NFKC'));
  const base = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function lockBackup(data: AppData, photos: Photos, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify({ data, photos }));
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(password, salt), plain);
  return JSON.stringify({ app: 'panchis', format: 2, salt: toText(salt), iv: toText(iv), data: toText(new Uint8Array(locked)) });
}

/** A wrong password and a damaged file fail the same integrity check, so they are reported together as `password`. */
export async function openBackup(text: string, password: string): Promise<OpenedBackup> {
  let file: z.infer<typeof fileSchema>;
  try {
    if (text.length > MAX_BACKUP_LENGTH) return { ok: false, problem: 'file' };
    file = fileSchema.parse(JSON.parse(text));
  } catch {
    return { ok: false, problem: 'file' };
  }
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(file.iv) }, await deriveKey(password, toBytes(file.salt)), toBytes(file.data));
  } catch {
    return { ok: false, problem: 'password' };
  }
  try {
    const content = JSON.parse(new TextDecoder().decode(plain));
    const data = appDataSchema.parse(file.format === 1 ? content : content.data);
    const photos = file.format === 1 ? {} : photosSchema.parse(content.photos);
    return data.profile ? { ok: true, data, photos } : { ok: false, problem: 'file' };
  } catch {
    return { ok: false, problem: 'file' };
  }
}

export const backupName = (today: string) => `panchis-copia-${today}.json`;

const BACKUP_EVERY_DAYS = 14;
const FIRST_BACKUP_RECORDS = 3;
export function backupDue(data: AppData, today: string): boolean {
  if (data.lastBackup) return data.lastBackup <= addDays(today, -BACKUP_EVERY_DAYS);
  return data.wellbeing.length + data.sessions.length + data.memories.length + data.album.length >= FIRST_BACKUP_RECORDS;
}
