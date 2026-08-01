/**
 * config/firebase.js — Firebase Setup
 */
import { initializeApp }        from 'firebase/app';
import { getAuth }              from 'firebase/auth';
import { getFirestore }         from 'firebase/firestore';

const firebaseConfig = {
  apiKey:            "AIzaSyD6V9JVX4vKRqlzvrv6oqjBR1DWO9pBbzY",
  authDomain:        "ecomstore-myapp.firebaseapp.com",
  projectId:         "ecomstore-myapp",
  storageBucket:     "ecomstore-myapp.firebasestorage.app",
  messagingSenderId: "158818553721",
  appId:             "1:158818553721:web:5c5bcbf671c4302c3329a8",
  measurementId:     "G-B2BXFQZ5BZ",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;
