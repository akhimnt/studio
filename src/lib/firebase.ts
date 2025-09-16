// @ts-nocheck
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "studio-8100269280-1fcba",
  "appId": "1:678811844952:web:6faf6fdf873dde968a252d",
  "storageBucket": "studio-8100269280-1fcba.firebasestorage.app",
  "apiKey": "AIzaSyC0JUWyb74NW9vprxcmXySH8mEqTou8YZY",
  "authDomain": "studio-8100269280-1fcba.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "678811844952"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
