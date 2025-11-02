import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBj8rJsEjEWsHWPIoCF62qTcdGdA2bJUMY",
  authDomain: "movie-review-app-8f624.firebaseapp.com",
  projectId: "movie-review-app-8f624",
  storageBucket: "movie-review-app-8f624.firebasestorage.app",
  messagingSenderId: "603948737447",
  appId: "1:603948737447:web:c3c4f640f8be4a08b5cc82"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Authentication
const auth = getAuth(app);

export { db, auth }; // Make sure auth is exported!