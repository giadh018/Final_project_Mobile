import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../styles';

export default function AccountScreen({ mode, onSwitch, onDone }: {
  mode: 'login' | 'register';
  onSwitch: () => void;
  onDone: () => void;
}) {
  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [formValid, setFormValid] = useState(false);

  function handleSubmit() {
    if (formValid) {
      onDone();
      return;
    }
    if (isRegister && name.trim().length === 0) {
      setError('Enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Use at least 6 characters for your password.');
      return;
    }
    if (isRegister && password !== confirmation) {
      setError('The passwords must match.');
      return;
    }

    setError('');
    setPassword('');
    setConfirmation('');
    setFormValid(true);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.accountContent} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.logo}>frendi</Text>
            <Text accessibilityRole="header" style={styles.heading}>
              {isRegister ? 'Create your account' : 'Welcome back'}
            </Text>
            <Text style={styles.muted}>
              {isRegister ? 'Start planning your next activity.' : 'Sign in to plan your next activity.'}
            </Text>
          </View>

          {formValid ? (
            <View style={styles.detailCard}>
              <Text accessibilityRole="alert" style={styles.cardTitle}>Demo form validated</Text>
              <Text style={styles.muted}>Firebase will handle account creation and sign-in once connected.</Text>
            </View>
          ) : (
            <View style={styles.form}>
              {isRegister && (
                <>
                  <Text style={styles.fieldLabel}>Name</Text>
                  <TextInput
                    style={styles.input}
                    accessibilityLabel="Name"
                    placeholder="Your name"
                    placeholderTextColor="#637780"
                    autoComplete="name"
                    value={name}
                    onChangeText={setName}
                  />
                </>
              )}
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.input}
                accessibilityLabel="Email"
                placeholder="name@example.com"
                placeholderTextColor="#637780"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <Text style={styles.fieldLabel}>Password</Text>
              <TextInput
                style={styles.input}
                accessibilityLabel="Password"
                placeholder="At least 6 characters"
                placeholderTextColor="#637780"
                autoCapitalize="none"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              {isRegister && (
                <>
                  <Text style={styles.fieldLabel}>Confirm password</Text>
                  <TextInput
                    style={styles.input}
                    accessibilityLabel="Confirm password"
                    placeholder="Enter the password again"
                    placeholderTextColor="#637780"
                    autoCapitalize="none"
                    secureTextEntry
                    value={confirmation}
                    onChangeText={setConfirmation}
                  />
                </>
              )}
            </View>
          )}

          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

          <Pressable style={styles.primaryButton} accessibilityRole="button" onPress={handleSubmit}>
            <Text style={styles.primaryLabel}>
              {formValid
                ? (isRegister ? 'Back to sign in' : 'Back to Frendi')
                : (isRegister ? 'Create account' : 'Sign in')}
            </Text>
          </Pressable>

          {!formValid && (
            <>
              <Pressable style={styles.linkButton} accessibilityRole="button" onPress={onSwitch}>
                <Text style={styles.link}>
                  {isRegister ? 'Already have an account? Sign in' : 'New to Frendi? Create an account'}
                </Text>
              </Pressable>
              <Text style={styles.demoNote}>Demo form. Use example details for testing.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
