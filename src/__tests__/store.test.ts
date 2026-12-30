import AsyncStorage from '@react-native-async-storage/async-storage';

import { emptyData, profileSchema } from '@/domain/model';
import { reducer } from '@/domain/reducer';
import { BACKUP_KEY, eraseData, loadData, saveData, STORAGE_KEY } from '@/state/storage';

import { data, day, profile } from './fixtures';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
beforeEach(() => AsyncStorage.clear());

test('data survives a round trip', async () => {
  const d = data({ wellbeing: [day('2026-12-23')] });
  await saveData(d);
  expect(await loadData()).toEqual(d);
});
test('data saved before text size and backups existed is still read', async () => {
  const { textSize, ...oldProfile } = profile;
  const { lastBackup, memories, album, reminders, voice, ...old } = data({ wellbeing: [day('2026-12-23')] });
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...old, profile: oldProfile }));
  expect(await loadData()).toEqual({ ...old, profile: { ...oldProfile, textSize }, lastBackup, memories, album, reminders, voice });
});
test('unreadable data is kept aside', async () => {
  await AsyncStorage.setItem(STORAGE_KEY, '{"version":9}');
  expect(await loadData()).toBe(emptyData);
  expect(await AsyncStorage.getItem(BACKUP_KEY)).toBe('{"version":9}');
});
test('erasing leaves nothing behind', async () => {
  await saveData(data());
  await AsyncStorage.setItem(BACKUP_KEY, 'x');
  await eraseData();
  expect(await AsyncStorage.getAllKeys()).toEqual([]);
});
test('confirming twice undoes the confirmation', () => {
  const action = { type: 'toggleRoutine', id: 'a', date: '2026-12-23', minutes: 600 } as const;
  const once = reducer(data(), action);
  expect(once.routineLog).toHaveLength(1);
  expect(reducer(once, action).routineLog).toEqual([]);
});
test('one wellbeing entry per day, in date order', () => {
  let d = reducer(data(), { type: 'saveWellbeing', entry: day('2026-12-23') });
  d = reducer(d, { type: 'saveWellbeing', entry: day('2026-12-22') });
  d = reducer(d, { type: 'saveWellbeing', entry: day('2026-12-23', { mood: 'alegria' }) });
  expect(d.wellbeing.map(e => [e.date, e.mood])).toEqual([['2026-12-22', 'calma'], ['2026-12-23', 'alegria']]);
});
test('a session is recorded once', () => {
  const action = { type: 'completeSession', id: 'x', sessionId: 'cafe', date: '2026-12-23' } as const;
  expect(reducer(reducer(data(), action), action).sessions).toHaveLength(1);
});
test('the profile is validated', () => {
  expect(profileSchema.safeParse(profile).success).toBe(true);
  for (const bad of [{ pin: '12' }, { carerPhone: 'ana' }, { personName: ' ' }, { emergencyNumber: '' }])
    expect(profileSchema.safeParse({ ...profile, ...bad }).success).toBe(false);
});
