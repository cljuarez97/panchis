import type { Reminder, ReminderPath } from '@/domain/reminders';

/** A browser cannot show a notice at a set time without a server, so the web version uses the calendar of the phone. */
export type ReminderStatus = 'on' | 'denied';
export const canNotify = false;
export const syncReminders = async (_plan: Reminder[]) => {};
export const reminderStatus = async (): Promise<ReminderStatus> => 'denied';
export const testReminder = async () => {};
export const useReminderTap = (_open: (path: ReminderPath) => void) => {};
