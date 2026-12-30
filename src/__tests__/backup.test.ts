import { backupDue, backupName, lockBackup, openBackup, type Photos } from '@/domain/backup';
import { emptyData } from '@/domain/model';

import { data, day } from './fixtures';

const full = data({ wellbeing: [day('2026-12-23')], message: 'Luis le llama a las 6.', lastBackup: '2026-12-30' });
const photos = { 'abc-123': 'data:image/jpeg;base64,/9j/4AAQ' };
const password = 'café con pan';

test('a backup opens with its password, however the accent was typed', async () => {
  const file = await lockBackup(full, photos, password.normalize('NFC'));
  expect(await openBackup(file, password.normalize('NFD'))).toEqual({ ok: true, data: full, photos });
});
test('nothing personal can be read in the file', async () => {
  const file = await lockBackup(full, photos, password);
  for (const text of ['Rosa', 'Ana', '55 0000', 'Luis', 'calma', password, '/9j/4AAQ']) {
    expect(file).not.toContain(text);
  }
  expect(Object.keys(JSON.parse(file))).toEqual(['app', 'format', 'salt', 'iv', 'data']);
});
test('two backups of the same data never share salt or iv', async () => {
  const [a, b] = (await Promise.all([lockBackup(full, photos, password), lockBackup(full, photos, password)])).map(f => JSON.parse(f));
  expect(a.salt).not.toBe(b.salt);
  expect(a.iv).not.toBe(b.iv);
});
test('a wrong password or a changed file is rejected', async () => {
  const file = await lockBackup(full, photos, password);
  expect(await openBackup(file, 'otra clave')).toEqual({ ok: false, problem: 'password' });
  const parsed = JSON.parse(file);
  const changed = JSON.stringify({ ...parsed, data: (parsed.data[0] === 'A' ? 'B' : 'A') + parsed.data.slice(1) });
  expect(await openBackup(changed, password)).toEqual({ ok: false, problem: 'password' });
});
test('other files are rejected', async () => {
  for (const text of ['', 'hola', '{}', '{"app":"panchis","format":3}']) expect(await openBackup(text, password)).toEqual({ ok: false, problem: 'file' });
  expect(await openBackup(await lockBackup(emptyData, photos, password), password)).toEqual({ ok: false, problem: 'file' });
});
test('a backup made before photos existed still opens', async () => {
  // Written by the first released version, with format 1.
  const { memories, album, reminders, voice, ...old } = full;
  const salt = new Uint8Array(16).fill(7), iv = new Uint8Array(12).fill(9);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode('clave de prueba'), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(old)));
  const text = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
  const file = JSON.stringify({ app: 'panchis', format: 1, salt: text(salt), iv: text(iv), data: text(new Uint8Array(locked)) });
  expect(await openBackup(file, 'clave de prueba')).toEqual({ ok: true, data: { ...old, memories, album, reminders, voice }, photos: {} });
});
test('photos with an unsafe name or type are rejected', async () => {
  for (const bad of [{ '../x': photos['abc-123'] }, { abc: 'data:text/html;base64,AAAA' }] as Photos[]) expect(await openBackup(await lockBackup(full, bad, password), password)).toEqual({ ok: false, problem: 'file' });
});
test('a reminder appears after the first records and then every two weeks', () => {
  const three = [day('2026-12-21'), day('2026-12-22'), day('2026-12-23')];
  expect(backupDue(data({ wellbeing: three.slice(1) }), '2026-12-23')).toBe(false);
  expect(backupDue(data({ wellbeing: three }), '2026-12-23')).toBe(true);
  expect(backupDue(data({ wellbeing: three, lastBackup: '2026-12-10' }), '2026-12-23')).toBe(false);
  expect(backupDue(data({ wellbeing: three, lastBackup: '2026-12-09' }), '2026-12-23')).toBe(true);
  expect(backupName('2026-12-30')).toBe('panchis-copia-2026-12-30.json');
});
