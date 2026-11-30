import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { activities } from '../data/activities';
import type { Activity } from '../data/activities';
import { subscribeToNotificationSettings, syncActivityReminders } from './notificationSettings';

type Plans = { savedIds: string[]; cancelledIds: string[]; items: Activity[] };

const storageKey = 'frendi-saved-activities';

function isIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((id) => typeof id === 'string');
}

export default function useActivityPlans(userId?: string, authReady: boolean = true) {
  const [plans, setPlans] = useState<Plans>({ savedIds: [], cancelledIds: [], items: [] });
  const [storageBusy, setStorageBusy] = useState(true);
  const [storageError, setStorageError] = useState('');
  const [reminderError, setReminderError] = useState('');
  const locked = useRef(true);

  useEffect(() => {
    let active = true;

    async function loadPlans() {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const stored = raw ? JSON.parse(raw) : [];
        let next: Plans;

        if (isIdList(stored)) {
          next = { savedIds: stored, cancelledIds: [], items: activities };
        } else {
          if (!stored || !isIdList(stored.savedIds) || !isIdList(stored.cancelledIds)) {
            throw new Error('Invalid saved activities.');
          }
          if (stored.items !== undefined && !Array.isArray(stored.items)) {
            throw new Error('Invalid activity information.');
          }

          next = {
            savedIds: stored.savedIds,
            cancelledIds: stored.cancelledIds.filter((id: string) => !stored.savedIds.includes(id)),
            items: stored.items ?? activities,
          };
        }

        if (!active) return;

        setPlans(next);
        locked.current = false;
        setStorageBusy(false);
      } catch {
        if (active) setStorageError('Could not load your activities. Reopen the app to try again.');
      }
    }

    loadPlans();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authReady || storageBusy) return;
    let active = true;

    async function updateReminders() {
      try {
        const saved = plans.items.filter((item) => plans.savedIds.includes(item.id));
        await syncActivityReminders(userId, saved);
        if (active) setReminderError('');
      } catch (error) {
        if (active) setReminderError(error instanceof Error ? error.message : 'Could not update activity reminders.');
      }
    }

    updateReminders();

    const unsubscribe = subscribeToNotificationSettings(() => { updateReminders(); });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') updateReminders();
    });

    return () => {
      active = false;
      unsubscribe();
      subscription.remove();
    };
  }, [userId, authReady, plans, storageBusy]);

  async function toggleSavedActivity(value: Activity | string) {
    if (locked.current) return;

    const activity = typeof value === 'string'
      ? plans.items.find((item) => item.id === value) || activities.find((item) => item.id === value)
      : value;

    if (!activity) {
      setStorageError('Open the activity details and try again.');
      return;
    }

    locked.current = true;
    setStorageBusy(true);
    setStorageError('');

    const id = activity.id;
    const wasSaved = plans.savedIds.includes(id);
    const next: Plans = {
      savedIds: wasSaved ? plans.savedIds.filter((savedId) => savedId !== id) : [...plans.savedIds, id],
      cancelledIds: wasSaved ? [...plans.cancelledIds.filter((cancelledId) => cancelledId !== id), id] : plans.cancelledIds.filter((cancelledId) => cancelledId !== id),
      items: [...plans.items.filter((item) => item.id !== id), activity],
    };

    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      setPlans(next);
    } catch {
      setStorageError('Could not update your activities. Please try again.');
    } finally {
      locked.current = false;
      setStorageBusy(false);
    }
  }

  const savedActivities = plans.items.filter((item) => plans.savedIds.includes(item.id));
  const cancelledActivities = plans.items.filter((item) => plans.cancelledIds.includes(item.id));

  return {
    savedIds: plans.savedIds,
    cancelledIds: plans.cancelledIds,
    savedActivities,
    cancelledActivities,
    storageBusy,
    storageError,
    reminderError,
    toggleSavedActivity,
  };
}