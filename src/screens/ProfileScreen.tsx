import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendPasswordResetEmail, signOut, updateProfile } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Activity } from '../data/activities';
import { authErrorMessage, getFirebaseAuth } from '../services/firebase';
import MyActivitiesSection from '../components/MyActivitiesSection';
import type { PlannedActivity } from '../components/MyActivitiesSection';
import NotificationSettings from '../components/NotificationSettings';
import { profileStyles as styles } from '../services/profileStyles';

type Props = {
  user: User;
  onSignedOut: () => void;
  savedActivities?: PlannedActivity[];
  cancelledActivities?: PlannedActivity[];
  onOpenActivity?: (activity: Activity) => void;
  onToggleSaved?: (id: string) => void;
  plansBusy?: boolean;
  planError?: string;
};

type Contact = { phone: string; city: string };
type Panel = 'none' | 'edit' | 'settings';

export default function ProfileScreen({ user, onSignedOut, savedActivities = [], cancelledActivities = [], onOpenActivity, onToggleSaved, plansBusy = false, planError = '' }: Props) {
  const [name, setName] = useState(user.displayName ?? '');
  const [savedName, setSavedName] = useState(user.displayName ?? '');
  const [contact, setContact] = useState<Contact>({ phone: '', city: '' });
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [panel, setPanel] = useState<Panel>('none');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState('');
  const [settingsMessage, setSettingsMessage] = useState('');
  const storageKey = 'frendi-profile-' + user.uid;

  useEffect(() => {
    let active = true;

    async function loadContact() {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const stored: Contact = raw ? JSON.parse(raw) : { phone: '', city: '' };

        if (typeof stored.phone !== 'string' || typeof stored.city !== 'string') {
          throw new Error('Invalid contact data');
        }
        if (!active) return;

        setContact(stored);
        setPhone(stored.phone);
        setCity(stored.city);
        setLoaded(true);
      } catch {
        if (active) setMessage('Could not load contact details. Reopen Profile to try again.');
      }
    }

    loadContact();
    return () => { active = false; };
  }, [storageKey]);

  const created = new Date(user.metadata.creationTime ?? '');
  const memberSince = Number.isFinite(created.getTime()) ? created.getFullYear() : '';
  const displayName = savedName || 'Your profile';
  const initials = savedName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase() || 'F';

  function openPanel(next: 'edit' | 'settings') {
    setMessage('');
    setSettingsMessage('');
    setName(savedName);
    setPhone(contact.phone);
    setCity(contact.city);
    setPanel(panel === next ? 'none' : next);
  }

  async function saveProfile() {
    if (busy || !loaded) return;

    if (!name.trim()) {
      setMessage('Enter your name.');
      return;
    }

    setBusy(true);
    setMessage('');
    let nameSaved = false;

    try {
      await updateProfile(user, { displayName: name.trim() });
      setSavedName(name.trim());
      nameSaved = true;

      const nextContact = { phone: phone.trim(), city: city.trim() };
      await AsyncStorage.setItem(storageKey, JSON.stringify(nextContact));
      setContact(nextContact);
      setPanel('none');
      setMessage('Profile updated.');
    } catch (error) {
      setMessage(nameSaved ? 'Name saved. Phone and city could not be saved. Please try again.' : authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (busy || !user.email) return;
    setBusy(true);
    setSettingsMessage('');

    try {
      await sendPasswordResetEmail(getFirebaseAuth(), user.email);
      setSettingsMessage('Reset link requested. Check your email and spam folder.');
    } catch (error) {
      setSettingsMessage(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    setMessage('');

    try {
      await signOut(getFirebaseAuth());
      onSignedOut();
    } catch (error) {
      setMessage(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

    return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.banner} />

          <View style={styles.profileCard}>
            <View style={styles.identity}>
              <View style={styles.avatar}>
                <Text style={styles.initials}>{initials}</Text>
              </View>
              <View style={styles.identityText}>
                <Text accessibilityRole="header" style={styles.name}>{displayName}</Text>
                {!!memberSince && <Text style={styles.muted}>Member since {memberSince}</Text>}
              </View>
            </View>

            <View style={styles.divider} />
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{user.email}</Text>
            <Text style={styles.label}>Phone</Text>
            <Text style={styles.value}>{contact.phone || 'Add in Edit profile'}</Text>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.value}>{contact.city || 'Add in Edit profile'}</Text>
          </View>

          <View style={styles.card}>
            <Pressable style={styles.menuRow} accessibilityRole="button" disabled={busy} onPress={() => openPanel('settings')}>
              <Text style={styles.menuText}>Settings</Text>
            </Pressable>
            <Pressable style={styles.menuRow} accessibilityRole="button" disabled={busy} onPress={() => openPanel('edit')}>
              <Text style={styles.menuText}>Edit profile</Text>
            </Pressable>
            <View style={styles.divider} />
            <Pressable style={styles.menuRow} accessibilityRole="button" disabled={busy} onPress={logout}>
              <Text style={styles.logout}>Sign out</Text>
            </Pressable>
          </View>

          {panel === 'edit' && (
            <View style={styles.card}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Edit profile</Text>
              <Text style={styles.label}>Name</Text>
              <TextInput style={styles.input} accessibilityLabel="Display name" value={name} onChangeText={setName} maxLength={60} editable={!busy} />
              <Text style={styles.label}>Phone</Text>
              <TextInput style={styles.input} accessibilityLabel="Phone" value={phone} onChangeText={setPhone} maxLength={30} keyboardType="phone-pad" editable={!busy} />
              <Text style={styles.label}>Location</Text>
              <TextInput style={styles.input} accessibilityLabel="Location" value={city} onChangeText={setCity} maxLength={100} editable={!busy} />

              <Pressable style={[styles.button, (busy || !loaded) && styles.disabled]} accessibilityRole="button" disabled={busy || !loaded} onPress={saveProfile}>
                <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Save profile'}</Text>
              </Pressable>
              <Pressable style={styles.menuRow} accessibilityRole="button" disabled={busy} onPress={() => setPanel('none')}>
                <Text style={styles.link}>Cancel editing</Text>
              </Pressable>
            </View>
          )}

          {!!message && <Text accessibilityRole="alert" style={styles.message}>{message}</Text>}

          <MyActivitiesSection savedActivities={savedActivities} cancelledActivities={cancelledActivities} onOpenActivity={onOpenActivity} onToggleSaved={onToggleSaved} busy={plansBusy} error={planError} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={panel === 'settings'} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPanel('none')}>
        <SafeAreaView style={styles.screen}>
          <View style={styles.settingsHeader}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Settings</Text>
            <Pressable style={styles.menuRow} accessibilityRole="button" onPress={() => setPanel('none')}>
              <Text style={styles.link}>Done</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.settingsContent}>
            {panel === 'settings' && <NotificationSettings key={user.uid} userId={user.uid} />}

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Password</Text>
              <Text style={styles.muted}>Send a link to your email to change your password.</Text>
              <Text style={styles.value}>{user.email}</Text>
              <Pressable style={[styles.button, busy && styles.disabled]} accessibilityRole="button" disabled={busy || !user.email} onPress={resetPassword}>
                <Text style={styles.buttonText}>{busy ? 'Sending…' : 'Send reset link'}</Text>
              </Pressable>
              {!!settingsMessage && <Text accessibilityRole="alert" style={styles.muted}>{settingsMessage}</Text>}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}