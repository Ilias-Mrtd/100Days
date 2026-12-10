import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
// @ts-expect-error : exporté uniquement par la version React Native de firebase/auth (résolue par Metro)
import { getReactNativePersistence } from 'firebase/auth';
import { initializeAuth, getAuth, type Auth } from 'firebase/auth';
import { initializeFirestore, getFirestore, type Firestore } from 'firebase/firestore';

/** Même projet Firebase que l'ancienne app : comptes, amis et objectifs sont conservés. */
const config = {
  apiKey: 'AIzaSyAihNpD1N7L2wPxyMuZY1in1OhrfhlRtCQ',
  authDomain: 'days-15b1c.firebaseapp.com',
  projectId: 'days-15b1c',
  storageBucket: 'days-15b1c.firebasestorage.app',
  messagingSenderId: '460300343085',
  appId: '1:460300343085:ios:85d8e988affc0e433765a4',
};

/** Client OAuth iOS (GoogleService-Info.plist) et client web (pour Android), pour la connexion Google. */
export const googleIosClientId = '460300343085-8k6n4s696lbvcv2agfvcbnih8dhqkh6f.apps.googleusercontent.com';

const firstLaunch = getApps().length === 0;
const app = firstLaunch ? initializeApp(config) : getApp();

export const auth: Auth = firstLaunch
  ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  : getAuth(app);

export const db: Firestore = firstLaunch
  ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true })
  : getFirestore(app);
