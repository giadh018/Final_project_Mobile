import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { Activity } from '../data/activities';

export type ReminderMinutes = number;
export type NotificationSettings = { enabled: boolean; minutes: ReminderMinutes };

export const defaultSettings: NotificationSettings = { enabled: false, minutes: 60 };

const settingsListeners = new Set<() => void>();
let reminderQueue: Promise<void> = Promise.resolve();

function settingsKey(uid: string) {
  return 'frendi-notifications-' + uid;
}

export async function loadNotificationSettings(uid: string): Promise<NotificationSettings> {
  const raw = await AsyncStorage.getItem(settingsKey(uid));
  if (!raw) return { ...defaultSettings };

  const saved = JSON.parse(raw) as NotificationSettings;
  if (typeof saved.enabled !== 'boolean' || !Number.isSafeInteger(saved.minutes) || saved.minutes < 1) {
    throw new Error('Could not read notification settings.');
  }

  return saved;
}

async function notifications() {
  if (Platform.OS === 'web') throw new Error('Open Frendi on your phone to enable notifications.');

  const api = await import('expo-notifications');
  api.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });

  return api;
}

async function requestPermission() {
  const api = await notifications();

  if (Platform.OS === 'android') {
    await api.setNotificationChannelAsync('frendi-reminders', { name: 'Activity reminders', importance: api.AndroidImportance.DEFAULT });
  }

  let permission = await api.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await api.requestPermissionsAsync();
  }

  const allowed = permission.granted || permission.ios?.status === api.IosAuthorizationStatus.PROVISIONAL;
  if (!allowed) throw new Error('Notifications are blocked. Allow notifications in your phone settings, then try again.');

  return api;
}

export async function saveNotificationSettings(uid: string, value: NotificationSettings) {
  if (!Number.isSafeInteger(value.minutes) || value.minutes < 1) {
    throw new Error('Enter a positive whole number.');
  }

  if (value.enabled) {
    await requestPermission();
  } else if (Platform.OS !== 'web') {
    const api = await notifications();
    const pending = await api.getAllScheduledNotificationsAsync();

    for (const notification of pending) {
      if (notification.content.data?.frendiUid === uid) {
        await api.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
  }

  await AsyncStorage.setItem(settingsKey(uid), JSON.stringify(value));
  for (const listener of settingsListeners) listener();
}

export async function sendTestNotification(uid: string) {
  const settings = await loadNotificationSettings(uid);
  if (!settings.enabled) throw new Error('Turn on notifications first.');

  const api = await requestPermission();
  const identifier = 'frendi-test-' + uid;

  await api.cancelScheduledNotificationAsync(identifier);
  await api.scheduleNotificationAsync({
    identifier,
    content: {
      title: 'Frendi',
      body: 'Your test notification is working.',
      data: { frendiUid: uid },
      sound: 'default',
    },
    trigger: {
      type: api.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      channelId: Platform.OS === 'android' ? 'frendi-reminders' : undefined,
    },
  });
}

export function subscribeToNotificationSettings(listener: () => void) {
  settingsListeners.add(listener);
  return () => { settingsListeners.delete(listener); };
}

// Process reminder updates one at a time.
export function syncActivityReminders(uid: string | undefined, activities: Activity[]): Promise<void> {
  const update = reminderQueue.then(() => updateActivityReminders(uid, activities));
  reminderQueue = update.catch(() => {});
  return update;
}

async function updateActivityReminders(uid: string | undefined, activities: Activity[]) {
  if (Platform.OS === 'web') return;

  const api = await notifications();
  const pending = await api.getAllScheduledNotificationsAsync();

  // Replace activity reminders without removing test notifications.
  for (const notification of pending) {
    if (notification.content.data?.frendiReminder === true) {
      await api.cancelScheduledNotificationAsync(notification.identifier);
    }
  }

  if (!uid) return;

  const settings = await loadNotificationSettings(uid);
  if (!settings.enabled) return;

  const permission = await api.getPermissionsAsync();
  const allowed = permission.granted || permission.ios?.status === api.IosAuthorizationStatus.PROVISIONAL;
  if (!allowed) throw new Error('Reminders are blocked. Allow notifications in phone settings.');

  if (Platform.OS === 'android') {
    await api.setNotificationChannelAsync('frendi-reminders', { name: 'Activity reminders', importance: api.AndroidImportance.DEFAULT });
  }

  const now = Date.now();
  const reminders = activities
    .map((activity) => ({ activity, remindAt: Date.parse(activity.startsAt ?? '') - settings.minutes * 60 * 1000 }))
    .filter((item) => Number.isFinite(item.remindAt) && item.remindAt > now)
    .sort((a, b) => a.remindAt - b.remindAt)
    .slice(0, 50);

  for (const { activity, remindAt } of reminders) {
    if (remindAt <= Date.now()) continue;

    await api.scheduleNotificationAsync({
      identifier: 'frendi-activity-' + uid + '-' + activity.id,
      content: {
        title: 'Upcoming activity',
        body: `${activity.title} starts in ${settings.minutes} minutes. ${activity.location}`,
        sound: 'default',
        data: { frendiUid: uid, frendiReminder: true, activityId: activity.id },
      },
      trigger: {
        type: api.SchedulableTriggerInputTypes.DATE,
        date: new Date(remindAt),
        channelId: Platform.OS === 'android' ? 'frendi-reminders' : undefined,
      },
    });
  }
}