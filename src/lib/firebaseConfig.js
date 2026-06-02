import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDxrVfZK0SXZAzfaw1s5Bhe2QW07ksZppQ",
  authDomain: "anniversaire-countdown.firebaseapp.com",
  projectId: "anniversaire-countdown",
  storageBucket: "anniversaire-countdown.firebasestorage.app",
  messagingSenderId: "131628700807",
  appId: "1:131628700807:web:e1505877595d19baf51422",
  measurementId: "G-M0XKMKM9M8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
