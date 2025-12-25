import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyC6XkOE4174eO132DmXoTL_g9u2XjEYL7Q",
  authDomain: "kitaptakas-3cfae.firebaseapp.com",
  projectId: "kitaptakas-3cfae",
  storageBucket: "kitaptakas-3cfae.firebasestorage.app",
  messagingSenderId: "272863005470",
  appId: "1:272863005470:web:ac0c7acf9954e4478a170f",
  measurementId: "G-PQCHVZ5ZDW"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export { auth };
export const db = getFirestore(app);
