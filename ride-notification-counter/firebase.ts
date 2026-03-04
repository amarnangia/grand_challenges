import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBpogTAf4aq3CFY1asKK79CrPS3kEMX2Uo",
  authDomain: "grand-challenges-25-26.firebaseapp.com",
  projectId: "grand-challenges-25-26",
  storageBucket: "grand-challenges-25-26.firebasestorage.app",
  messagingSenderId: "596978900343",
  appId: "1:596978900343:web:3ab62ddf20327616701572",
  measurementId: "G-YZGJVZEKWQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// TypeScript interface for ride result data
export interface RideResult {
  name: string;
  actualCount: number;
  guessedCount: number;
  difference: number;
}

import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Saves a ride result to Firestore
 * @param result - The ride result data (without timestamp)
 * @returns Promise that resolves when the document is saved
 */
export async function saveRideResult(result: RideResult): Promise<void> {
  try {
    const ridesCollection = collection(db, 'rides');
    await addDoc(ridesCollection, {
      ...result,
      timestamp: serverTimestamp()
    });
    console.log('Ride result saved successfully');
  } catch (error) {
    console.error('Error saving ride result:', error);
    throw error;
  }
}
