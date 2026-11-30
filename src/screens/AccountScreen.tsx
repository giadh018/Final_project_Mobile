import { useState } from 'react';
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authErrorMessage, firebaseConfigured, getFirebaseAuth } from '../services/firebase';
import { styles } from '../styles';

type Props = { mode: 'login' | 'register'; onSwitch: () => void; onDone: () => void };

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function AccountScreen({ mode, onSwitch, onDone }: Props) {
  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function handleSubmit() {
    if (busy) return;

    if (isRegister && !name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password || (isRegister && password.length < 6)) {
      setError(isRegister ? 'Use at least 6 characters for your password.' : 'Enter your password.');
      return;
    }
    if (isRegister && password !== confirmation) {
      setError('The passwords must match.');
      return;
    }

    setError('');
    setNotice('');
    setBusy(true);

    try {
      const auth = getFirebaseAuth();

      if (isRegister) {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
          await updateProfile(result.user, { displayName: name.trim() });
        } catch {
          // Registration succeeded. The name can be updated in Profile.
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      setPassword('');
      setConfirmation('');
      onDone();
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (busy) return;

    if (!isValidEmail(email)) {
      setError('Enter your email above first.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
      setNotice('If an account exists for this email, a reset link will be sent. Check your inbox and spam.');
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.keyboardArea} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.accountContent} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.logo}>frendi</Text>
            <Text accessibilityRole="header" style={styles.heading}>{isRegister ? 'Create your account' : 'Welcome back'}</Text>
            <Text style={styles.muted}>{isRegister ? 'Start planning your next activity.' : 'Sign in to plan your next activity.'}</Text>
          </View>

          <View style={styles.form}>
            {isRegister && (
              <>
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput style={styles.input} editable={!busy} accessibilityLabel="Name" placeholder="Your name" placeholderTextColor="#637780" autoComplete="name" value={name} onChangeText={setName} />
              </>
            )}

            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput style={styles.input} editable={!busy} accessibilityLabel="Email" placeholder="name@example.com" placeholderTextColor="#637780" autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput style={styles.input} editable={!busy} accessibilityLabel="Password" placeholder="At least 6 characters" placeholderTextColor="#637780" autoCapitalize="none" secureTextEntry value={password} onChangeText={setPassword} />

            {isRegister && (
              <>
                <Text style={styles.fieldLabel}>Confirm password</Text>
                <TextInput style={styles.input} editable={!busy} accessibilityLabel="Confirm password" placeholder="Enter the password again" placeholderTextColor="#637780" autoCapitalize="none" secureTextEntry value={confirmation} onChangeText={setConfirmation} />
              </>
            )}
          </View>

          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          {!firebaseConfigured && <Text style={styles.error}>Add your Firebase configuration to .env and restart Expo.</Text>}
          {!!notice && <Text accessibilityRole="alert" style={styles.muted}>{notice}</Text>}

          <Pressable style={[styles.primaryButton, busy && styles.disabled]} accessibilityRole="button" disabled={busy} onPress={handleSubmit}>
            <Text style={styles.primaryLabel}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</Text>
          </Pressable>

          {!isRegister && (
            <Pressable style={styles.linkButton} accessibilityRole="button" disabled={busy} onPress={resetPassword}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
          )}

          <Pressable style={styles.linkButton} accessibilityRole="button" disabled={busy} onPress={onSwitch}>
            <Text style={styles.link}>{isRegister ? 'Already have an account? Sign in' : 'New to Frendi? Create an account'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}