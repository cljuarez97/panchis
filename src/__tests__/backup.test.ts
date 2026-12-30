import { backupDue, backupName, lockBackup, openBackup } from '@/domain/backup';
import { emptyData } from '@/domain/model';

import { data, day } from './fixtures';

const full = data({ wellbeing: [day('2026-12-23')], message: 'Luis le llama a las 6.', lastBackup: '2026-12-30' });
const password = 'café con pan';

test('a backup opens with its password, however the accent was typed', async () => {
  const file = await lockBackup(full, password.normalize('NFC'));
  expect(await openBackup(file, password.normalize('NFD'))).toEqual({ ok: true, data: full });
});
test('nothing personal can be read in the file', async () => {
  const file = await lockBackup(full, password);
  for (const text of ['Rosa', 'Ana', '55 0000', 'Luis', 'calma', password]) {
    expect(file).not.toContain(text);
  }
  expect(Object.keys(JSON.parse(file))).toEqual(['app', 'format', 'salt', 'iv', 'data']);
});
test('two backups of the same data never share salt or iv', async () => {
  const [a, b] = (await Promise.all([lockBackup(full, password), lockBackup(full, password)])).map(f => JSON.parse(f));
  expect(a.salt).not.toBe(b.salt);
  expect(a.iv).not.toBe(b.iv);
});
test('a wrong password or a changed file is rejected', async () => {
  const file = await lockBackup(full, password);
  expect(await openBackup(file, 'otra clave')).toEqual({ ok: false, problem: 'password' });
  const parsed = JSON.parse(file);
  const changed = JSON.stringify({ ...parsed, data: (parsed.data[0] === 'A' ? 'B' : 'A') + parsed.data.slice(1) });
  expect(await openBackup(changed, password)).toEqual({ ok: false, problem: 'password' });
});
test('other files are rejected', async () => {
  for (const text of ['', 'hola', '{}', '{"app":"panchis","format":2}']) expect(await openBackup(text, password)).toEqual({ ok: false, problem: 'file' });
  expect(await openBackup(await lockBackup(emptyData, password), password)).toEqual({ ok: false, problem: 'file' });
});
test('a reminder appears after the first records and then every two weeks', () => {
  const three = [day('2026-12-21'), day('2026-12-22'), day('2026-12-23')];
  expect(backupDue(data({ wellbeing: three.slice(1) }), '2026-12-23')).toBe(false);
  expect(backupDue(data({ wellbeing: three }), '2026-12-23')).toBe(true);
  expect(backupDue(data({ wellbeing: three, lastBackup: '2026-12-10' }), '2026-12-23')).toBe(false);
  expect(backupDue(data({ wellbeing: three, lastBackup: '2026-12-09' }), '2026-12-23')).toBe(true);
  expect(backupName('2026-12-30')).toBe('panchis-copia-2026-12-30.json');
});
