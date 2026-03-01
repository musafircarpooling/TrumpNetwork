/*
 * ================================================================
 * 🔥 FIREBASE CONFIGURATION — Trump Network
 * ================================================================
 * Firebase is LIVE and connected to the trumpnetwork project.
 * All data syncs to Firestore in real-time.
 * ================================================================
 */

import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCGr9zfqYOH7EOUcMCL7RzqW1u0zMu6wW4",
  authDomain: "trumpnetwork.firebaseapp.com",
  projectId: "trumpnetwork",
  storageBucket: "trumpnetwork.firebasestorage.app",
  messagingSenderId: "967896020416",
  appId: "1:967896020416:web:79543f0a8fb2e0085c4425",
  measurementId: "G-14CRSE7RZN"
};

// ── Internal initialization ──
export let FIREBASE_ENABLED = false;
export let db: Firestore | null = null;

let _app: FirebaseApp | null = null;

try {
  _app = initializeApp(firebaseConfig);
  db = getFirestore(_app);
  FIREBASE_ENABLED = true;
  console.log('🔥 Firebase connected — real-time sync enabled (Project: trumpnetwork)');
} catch (error) {
  console.warn('⚠️ Firebase initialization failed, using localStorage fallback:', error);
  FIREBASE_ENABLED = false;
  db = null;
}

export const firebaseApp = _app;
