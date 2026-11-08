import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Activity } from './src/data/activities';
import AccountScreen from './src/screens/AccountScreen';
import ActivityDetailsScreen from './src/screens/ActivityDetailsScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import { teal } from './src/styles';

type RootStackParamList = {
  Explore: undefined;
  Details: { activity: Activity };
  Login: undefined;
  Register: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const storageKey = 'frendi-saved-activities';

export default function App() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [storageBusy, setStorageBusy] = useState(true);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    async function loadSavedActivities() {
      try {
        const value = await AsyncStorage.getItem(storageKey);
        if (value !== null) {
          const ids: unknown = JSON.parse(value);
          if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
            throw new Error('Invalid activity list');
          }
          setSavedIds(ids);
        }
        setStorageBusy(false);
      } catch {
        setStorageError('Could not load your plan. Reopen Frendi to try again.');
      }
    }

    loadSavedActivities();
  }, []);

  async function toggleSavedActivity(id: string) {
    if (storageBusy) return;

    setStorageBusy(true);
    setStorageError('');
    const nextIds = savedIds.includes(id)
      ? savedIds.filter((savedId) => savedId !== id)
      : [...savedIds, id];

    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(nextIds));
      setSavedIds(nextIds);
    } catch {
      setStorageError('Could not update your plan. Please try again.');
    } finally {
      setStorageBusy(false);
    }
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerTintColor: teal, headerBackTitle: 'Back' }}>
          <Stack.Screen name="Explore" options={{ headerShown: false }}>
            {({ navigation }) => (
              <ExploreScreen
                savedIds={savedIds}
                storageError={storageError}
                onOpenActivity={(activity) => navigation.navigate('Details', { activity })}
                onOpenLogin={() => navigation.navigate('Login')}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Details" options={{ title: 'Activity details' }}>
            {({ route }) => (
              <ActivityDetailsScreen
                activity={route.params.activity}
                isSaved={savedIds.includes(route.params.activity.id)}
                storageBusy={storageBusy}
                storageError={storageError}
                onToggleSaved={() => toggleSavedActivity(route.params.activity.id)}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Login" options={{ title: 'Sign in' }}>
            {({ navigation }) => (
              <AccountScreen
                mode="login"
                onSwitch={() => navigation.navigate('Register')}
                onDone={() => navigation.goBack()}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Register" options={{ title: 'Create an account' }}>
            {({ navigation }) => (
              <AccountScreen
                mode="register"
                onSwitch={() => navigation.goBack()}
                onDone={() => navigation.goBack()}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
