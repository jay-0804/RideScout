
// src/services/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ✅ Your Firebase config (already correct)
const firebaseConfig = {
  apiKey: "AIzaSyAISYacB3zun0gDRfBFT69pqBTA9kGc2uc",
  authDomain: "routescout-80f80.firebaseapp.com",
  projectId: "routescout-80f80",
  storageBucket: "routescout-80f80.appspot.com", // 🔥 FIXED (important)
  messagingSenderId: "157569135779",
  appId: "1:157569135779:web:7f7d326e9aa89430113b16"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Services you ACTUALLY use
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

