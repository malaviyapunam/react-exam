import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
   apiKey: "AIzaSyBOEP7W3p_aKTs8Xld5Gg9pVSrsa55SRLk",
  authDomain: "hotel-management-ebcab.firebaseapp.com",
  projectId: "hotel-management-ebcab",
  storageBucket: "hotel-management-ebcab.firebasestorage.app",
  messagingSenderId: "414078279078",
  appId: "1:414078279078:web:258c69177c57fe93d4c367"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };