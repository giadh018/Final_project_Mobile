import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { firebaseConfigured, getFirebaseAuth, authErrorMessage } from './src/services/firebase';
import useActivityPlans from './src/services/useActivityPlans';
import type { Activity } from './src/data/activities';
import ProfileScreen from './src/screens/ProfileScreen';
import AccountScreen from './src/screens/AccountScreen';
import ActivityDetailsScreen from './src/screens/ActivityDetailsScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import MapScreen from './src/screens/MapScreen';
import { teal } from './src/styles';

type RootStackParamList = {
  Explore: undefined;
  Details: { activity: Activity };
  Login: undefined;
  Register: undefined;
  Profile: undefined;
  Map: { activity?: Activity; activities?: Activity[] } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [authError, setAuthError] = useState('');
  const { savedIds, savedActivities, cancelledActivities, storageBusy, storageError, reminderError, toggleSavedActivity } = useActivityPlans(user?.uid, authReady);

  useEffect(() => {
    if (!firebaseConfigured) return;

    try {
      return onAuthStateChanged(
        getFirebaseAuth(),
        (currentUser) => {
          setUser(currentUser);
          setAuthError('');
          setAuthReady(true);
        },
        (error) => {
          setAuthError(authErrorMessage(error));
          setAuthReady(true);
        }
      );
    } catch (error) {
      setAuthError(authErrorMessage(error));
      setAuthReady(true);
    }
  }, []);

  if (!authReady) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator accessibilityLabel="Restoring sign-in" color={teal} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      {!!authError && <Text accessibilityRole="alert">{authError}</Text>}
      {!!reminderError && <Text accessibilityRole="alert" style={{ padding: 12, color: '#B12E31' }}>{reminderError}</Text>}

      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerTintColor: teal, headerBackTitle: 'Back' }}>
          <Stack.Screen name="Explore" options={{ headerShown: false }}>
            {({ navigation }) => (
              <ExploreScreen
                savedIds={savedIds}
                savedActivities={savedActivities}
                storageError={storageError}
                onOpenActivity={(activity) => navigation.navigate('Details', { activity })}
                onOpenLogin={() => navigation.navigate(user ? 'Profile' : 'Login')}
                onOpenMap={(items) => navigation.navigate('Map', { activities: items })}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Details" options={{ title: 'Activity details' }}>
            {({ route, navigation }) => (
              <ActivityDetailsScreen
                activity={route.params.activity}
                isSaved={savedIds.includes(route.params.activity.id)}
                storageBusy={storageBusy}
                storageError={storageError}
                onToggleSaved={() => toggleSavedActivity(route.params.activity)}
                onOpenMap={() => navigation.navigate('Map', { activity: route.params.activity })}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="Login" options={{ title: 'Sign in' }}>
            {({ navigation }) => (
              <AccountScreen mode="login" onSwitch={() => navigation.navigate('Register')} onDone={() => navigation.popTo('Explore')} />
            )}
          </Stack.Screen>

          <Stack.Screen name="Register" options={{ title: 'Create an account' }}>
            {({ navigation }) => (
              <AccountScreen mode="register" onSwitch={() => navigation.goBack()} onDone={() => navigation.popTo('Explore')} />
            )}
          </Stack.Screen>

          <Stack.Screen name="Profile" options={{ title: 'Profile' }}>
            {({ navigation }) => user ? (
              <ProfileScreen
                key={user.uid}
                user={user}
                onSignedOut={() => navigation.popTo('Explore')}
                savedActivities={savedActivities}
                cancelledActivities={cancelledActivities}
                onToggleSaved={toggleSavedActivity}
                plansBusy={storageBusy}
                planError={storageError}
                onOpenActivity={(activity) => navigation.navigate('Details', { activity })}
              />
            ) : (
              <AccountScreen mode="login" onSwitch={() => navigation.navigate('Register')} onDone={() => navigation.popTo('Explore')} />
            )}
          </Stack.Screen>

          <Stack.Screen name="Map" options={{ title: 'Activity map' }}>
            {({ route, navigation }) => (
              <MapScreen activity={route.params?.activity} activities={route.params?.activities ?? savedActivities} onOpenActivity={(activity) => navigation.navigate('Details', { activity })} />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}