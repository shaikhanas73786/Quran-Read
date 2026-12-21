import { initializeApp } from 'firebase/app';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

/**
 * Optional one-time Firestore seed script for `people/*` and `config/app`.
 * Note: The app already falls back to src/config/app.ts if `people/*` is empty.
 *
 * Security rules intentionally block client writes to `people` and `config/app`,
 * so run this ONLY before deploying locked firestore.rules (or via Firebase Admin SDK).
 */
const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing env var: ${key}`);
    process.exit(1);
  }
}

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
});

const db = getFirestore(app);

const PEOPLE = [
  { id: 'kashifa', name: 'Kashifa', order: 1, paaraCount: 5, basePara: [1, 2, 3, 4, 5] },
  { id: 'lubna', name: 'Lubna', order: 2, paaraCount: 2, basePara: [6, 7] },
  { id: 'anas', name: 'Anas', order: 3, paaraCount: 2, basePara: [8, 9] },
  { id: 'umar', name: 'Umar', order: 4, paaraCount: 5, basePara: [10, 11, 12, 13, 14] },
  { id: 'sara', name: 'Sara', order: 5, paaraCount: 1, basePara: [15] },
  { id: 'khadija', name: 'Khadija', order: 6, paaraCount: 2, basePara: [16, 17] },
  { id: 'aamena', name: 'Aamena', order: 7, paaraCount: 3, basePara: [18, 19, 20] },
  { id: 'sauda', name: 'Sauda', order: 8, paaraCount: 2, basePara: [21, 22] },
  { id: 'rahela', name: 'Rahela', order: 9, paaraCount: 3, basePara: [23, 24, 25] },
  { id: 'javeriya', name: 'Javeriya', order: 10, paaraCount: 5, basePara: [26, 27, 28, 29, 30] },
];

for (const { id, ...data } of PEOPLE) {
  await setDoc(doc(db, 'people', id), data);
  console.log(`Seeded people/${id}`);
}

const dedicationText = process.env.VITE_DEDICATION_TEXT?.trim() ?? '';
await setDoc(doc(db, 'config', 'app'), { dedicationText }, { merge: true });
console.log('Seeded config/app');
process.exit(0);
