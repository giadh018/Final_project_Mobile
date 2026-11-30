import AsyncStorage from '@react-native-async-storage/async-storage';
// Firebase exposes this function at runtime on React Native, but its shared web types omit it.
// @ts-expect-error React Native export verified by the iOS and Android bundle checks.
import { getReactNativePersistence } from 'firebase/auth';

export const nativePersistence = getReactNativePersistence(AsyncStorage);
