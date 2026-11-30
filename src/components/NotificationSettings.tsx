import { useEffect, useState } from 'react';
import { Linking, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { defaultSettings, loadNotificationSettings, saveNotificationSettings, sendTestNotification } from '../services/notificationSettings';
import { profileStyles as styles } from '../services/profileStyles';

type Unit = 'min' | 'hour' | 'day';
type Props = { userId: string };

const units: Unit[] = ['min', 'hour', 'day'];

function toMinutes(amount: number, unit: Unit) {
  if (unit === 'day') return amount * 1440;
  if (unit === 'hour') return amount * 60;
  return amount;
}

export default function NotificationSettings({ userId }: Props) {
  const [settings, setSettings] = useState(defaultSettings);
  const [amount, setAmount] = useState('1');
  const [unit, setUnit] = useState<Unit>('hour');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    setReady(false);
    setMessage('');

    async function loadSettings() {
      try {
        const value = await loadNotificationSettings(userId);
        if (!active) return;

        setSettings(value);

        if (value.minutes % 1440 === 0) {
          setAmount(String(value.minutes / 1440));
          setUnit('day');
        } else if (value.minutes % 60 === 0) {
          setAmount(String(value.minutes / 60));
          setUnit('hour');
        } else {
          setAmount(String(value.minutes));
          setUnit('min');
        }

        setReady(true);
      } catch {
        if (active) setMessage('Could not load settings. Close Settings and open it again.');
      }
    }

    loadSettings();
    return () => { active = false; };
  }, [userId]);

  async function save(enabled: boolean, minutes: number) {
    if (busy || !ready) return;
    setBusy(true);
    setMessage('');

    try {
      const next = { enabled, minutes };
      await saveNotificationSettings(userId, next);
      setSettings(next);
      setMessage('Notification settings saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save notification settings.');
    } finally {
      setBusy(false);
    }
  }

  function saveReminderTime() {
    const number = Number(amount);
    const minutes = toMinutes(number, unit);

    if (!/^\d+$/.test(amount) || !Number.isSafeInteger(number) || number < 1 || !Number.isSafeInteger(minutes)) {
      setMessage('Enter a positive whole number, such as 10.');
      return;
    }

    save(settings.enabled, minutes);
  }

  async function testNotification() {
    if (busy || !ready || !settings.enabled) return;
    setBusy(true);
    setMessage('');

    try {
      await sendTestNotification(userId);
      setMessage('Test scheduled in 10 seconds. Check Notification Centre.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not schedule the test.');
    } finally {
      setBusy(false);
    }
  }

  async function openPhoneSettings() {
    try {
      await Linking.openSettings();
    } catch {
      setMessage('Open phone settings and allow notifications for Expo Go or Frendi.');
    }
  }

  const disabled = !ready || busy;
  const testDisabled = disabled || !settings.enabled;

  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Notifications</Text>
      <Text style={styles.menuText}>Activity reminders</Text>
      <Text style={styles.muted}>Get a reminder before your saved activities start.</Text>

      <Switch
        style={{ alignSelf: 'flex-start' }}
        accessibilityLabel="Activity reminders"
        value={settings.enabled}
        disabled={disabled}
        onValueChange={(enabled) => save(enabled, settings.minutes)}
        trackColor={{ false: '#D5DCDA', true: '#007D77' }}
      />

      <Text style={styles.label}>Remind me before an activity</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput style={[styles.input, { width: 80 }]} accessibilityLabel="Reminder amount" placeholder="1" keyboardType="number-pad" value={amount} editable={!disabled} onChangeText={setAmount} />
        <View style={[styles.tabs, { flex: 1, marginTop: 0 }]}>
          {units.map((item) => (
            <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: unit === item }} disabled={disabled} style={[styles.tab, unit === item && styles.activeTab]} onPress={() => setUnit(item)}>
              <Text style={styles.tabText}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable accessibilityRole="button" disabled={disabled} style={[styles.button, disabled && styles.disabled]} onPress={saveReminderTime}>
        <Text style={styles.buttonText}>Save reminder time</Text>
      </Pressable>

      <Text style={styles.muted}>Save after changing the number or unit. Activities without a start time or whose reminder time has passed are skipped.</Text>

      <Pressable accessibilityRole="button" disabled={testDisabled} style={[styles.button, testDisabled && styles.disabled]} onPress={testNotification}>
        <Text style={styles.buttonText}>{busy ? 'Please wait…' : 'Send test notification'}</Text>
      </Pressable>

      <Pressable accessibilityRole="button" style={styles.menuRow} onPress={openPhoneSettings}>
        <Text style={styles.link}>Open phone settings</Text>
      </Pressable>

      {!!message && <Text accessibilityRole="alert" style={styles.muted}>{message}</Text>}
    </View>
  );
}