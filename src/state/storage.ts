import AsyncStorage from '@react-native-async-storage/async-storage';

import { appDataSchema, emptyData, type AppData } from '@/domain/model';

export const STORAGE_KEY = 'panchis:data';
export const BACKUP_KEY = 'panchis:unreadable';

/** Unreadable data is set aside instead of being overwritten by an empty state. */
export async function loadData(): Promise<AppData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) return emptyData;
  try {
    return appDataSchema.parse(JSON.parse(raw));
  } catch {
    await AsyncStorage.setItem(BACKUP_KEY, raw);
    return emptyData;
  }
}

export const saveData = (data: AppData) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
export const eraseData = () => AsyncStorage.multiRemove([STORAGE_KEY, BACKUP_KEY]);
