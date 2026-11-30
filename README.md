# Frendi

Frendi is a mobile app for discovering events in Helsinki and planning personal activities.

## Features
- Search events and filter loaded results by category.
- View event details and locations on a map.
- Register, sign in and reset a password.
- Save and cancel personal activity plans.
- Edit profile information.
- Set local activity reminders with a custom reminder time.

## Technologies
- React Native, Expo and TypeScript
- React Navigation Native Stack for navigation
- Firebase Authentication for email/password accounts
- AsyncStorage for activity plans, contact details and notification settings
- Helsinki Linked Events REST API for event data
- react-native-maps for maps and markers
- expo-notifications for local reminders

## Running the app
1. Run `npm install`.
2. Create `.env` using `.env.example` and add your Firebase Web app configuration.
3. Enable Email/Password authentication in Firebase.
4. Run `npx expo start --go`.
5. Open the project in Expo Go on a phone.

## Notes
Activity plans are stored locally on the device and are shared between accounts on that device. Notifications require permission.

The first event in each loaded API page is replaced with a demo activity starting in 11 minutes, for demonstrating reminders.

Event data: City of Helsinki Linked Events, CC BY 4.0.