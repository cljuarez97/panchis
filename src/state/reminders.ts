import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { Reminder, ReminderPath } from '@/domain/reminders';

export type ReminderStatus = 'on' | 'denied';
export const canNotify = true;
const CHANNEL = 'avisos';
const paths: ReminderPath[] = ['/', '/recuerdo', '/recuerdos'];

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

async function allowed(): Promise<boolean> {
  // Android 13 only asks for permission once a channel exists.
  if (Platform.OS === 'android')
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Avisos diarios', importance: AndroidImportance.HIGH });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || !current.canAskAgain) return current.granted;
  return (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } })).granted;
}

const content = (r: Pick<Reminder, 'title' | 'body' | 'path'>) => ({ title: r.title, body: r.body, data: { path: r.path } });

async function replaceAll(plan: Reminder[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (plan.length === 0 || !(await allowed())) return;
  for (const r of plan)
    await Notifications.scheduleNotificationAsync({
      identifier: r.id, content: content(r),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(r.minutes / 60), minute: r.minutes % 60, channelId: CHANNEL },
    });
}

let queue: Promise<void> = Promise.resolve();
/** Two quick changes must not mix their notices, so each one waits for the previous. */
export function syncReminders(plan: Reminder[]) {
  queue = queue.catch(() => {}).then(() => replaceAll(plan));
  return queue;
}

export const reminderStatus = async (): Promise<ReminderStatus> => ((await Notifications.getPermissionsAsync()).granted ? 'on' : 'denied');

export async function testReminder() {
  if (!(await allowed())) return;
  await Notifications.scheduleNotificationAsync({
    content: content({ title: 'Su recuerdo de hoy', body: 'Aviso de prueba. Toque aquí para contarlo.', path: '/recuerdo' }),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: CHANNEL },
  });
}

export function useReminderTap(open: (path: ReminderPath) => void) {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const path = paths.find(p => p === response?.notification.request.content.data?.path);
    if (!path) return;
    Notifications.clearLastNotificationResponse();
    open(path);
  }, [response, open]);
}
