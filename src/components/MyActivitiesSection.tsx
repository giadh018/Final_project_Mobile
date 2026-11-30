import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Activity } from '../data/activities';
import { profileStyles as styles } from '../services/profileStyles';

export type PlannedActivity = Activity & { startsAt?: string; endsAt?: string };
type Tab = 'Upcoming' | 'Past' | 'Cancelled';

type Props = {
  savedActivities: PlannedActivity[];
  cancelledActivities: PlannedActivity[];
  onOpenActivity?: (activity: Activity) => void;
  onToggleSaved?: (id: string) => void;
  busy?: boolean;
  error?: string;
};

const tabs: Tab[] = ['Upcoming', 'Past', 'Cancelled'];
const emptyMessages = {
  Upcoming: 'No upcoming activities. Add an activity from Home.',
  Past: 'No past activities yet.',
  Cancelled: 'No cancelled activities.',
};

function formatTime(activity: PlannedActivity) {
  const start = Date.parse(activity.startsAt ?? '');
  if (!Number.isFinite(start)) return activity.time;
  return new Date(start).toLocaleString('en-GB', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MyActivitiesSection({ savedActivities, cancelledActivities, onOpenActivity, onToggleSaved, busy = false, error = '' }: Props) {
  const [tab, setTab] = useState<Tab>('Upcoming');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  function hasEnded(activity: PlannedActivity) {
    return Date.parse(activity.endsAt ?? activity.startsAt ?? '') <= now;
  }

  const lists = {
    Upcoming: savedActivities.filter((activity) => !hasEnded(activity)),
    Past: savedActivities.filter(hasEnded),
    Cancelled: cancelledActivities,
  };
  const visible = lists[tab];

  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>My Activities</Text>
      <View style={styles.tabs}>
        {tabs.map((item) => (
          <Pressable key={item} style={[styles.tab, tab === item && styles.activeTab]} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} onPress={() => setTab(item)}>
            <Text style={styles.tabText}>{item} ({lists[item].length})</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.muted}>Your personal activity plan.</Text>
      {!!error && <Text accessibilityRole="alert" style={styles.planError}>{error}</Text>}
      {busy && <Text style={styles.muted}>Updating your activities…</Text>}
      {!busy && visible.length === 0 && <Text style={styles.empty}>{emptyMessages[tab]}</Text>}

      {visible.map((activity) => (
        <View key={activity.id} style={styles.activity}>
          <Text style={styles.badge}>{tab === 'Upcoming' ? 'In my plan' : tab}</Text>
          <Text style={styles.activityTitle}>{activity.title}</Text>
          <Text style={styles.muted}>{formatTime(activity)}</Text>
          <Text style={styles.muted}>{activity.location}</Text>
          <Text style={styles.muted}>{activity.duration}</Text>
          <Text style={styles.link}>{activity.price}</Text>

          {onOpenActivity && (
            <Pressable style={styles.menuRow} accessibilityRole="button" onPress={() => onOpenActivity(activity)}>
              <Text style={styles.link}>View details</Text>
            </Pressable>
          )}

          {onToggleSaved && tab === 'Upcoming' && (
            <Pressable style={styles.menuRow} accessibilityRole="button" disabled={busy} onPress={() => onToggleSaved(activity.id)}>
              <Text style={styles.logout}>Cancel plan</Text>
            </Pressable>
          )}

          {onToggleSaved && tab === 'Cancelled' && !hasEnded(activity) && (
            <Pressable style={[styles.button, busy && styles.disabled]} accessibilityRole="button" disabled={busy} onPress={() => onToggleSaved(activity.id)}>
              <Text style={styles.buttonText}>Add to my plan again</Text>
            </Pressable>
          )}

          {tab === 'Cancelled' && hasEnded(activity) && <Text style={styles.muted}>This activity has ended.</Text>}
        </View>
      ))}
    </View>
  );
}