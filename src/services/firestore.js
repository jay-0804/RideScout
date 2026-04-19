// src/services/firestore.js
import {
  doc, setDoc, getDoc, updateDoc, deleteDoc,
  collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';

// ── User Preferences ──────────────────────────────────────────────
export const saveUserPreferences = async (userId, prefs) => {
  await setDoc(doc(db, 'users', userId, 'data', 'preferences'), {
    ...prefs, updatedAt: serverTimestamp()
  }, { merge: true });
};

export const getUserPreferences = async (userId) => {
  const snap = await getDoc(doc(db, 'users', userId, 'data', 'preferences'));
  return snap.exists() ? snap.data() : null;
};

// ── Saved Routes ──────────────────────────────────────────────────
export const saveRoute = async (userId, route) => {
  const ref = await addDoc(collection(db, 'users', userId, 'savedRoutes'), {
    ...route, createdAt: serverTimestamp()
  });
  return ref.id;
};

export const getSavedRoutes = async (userId) => {
  const snap = await getDocs(
    query(collection(db, 'users', userId, 'savedRoutes'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const deleteRoute = async (userId, routeId) => {
  await deleteDoc(doc(db, 'users', userId, 'savedRoutes', routeId));
};

// ── Ride History ──────────────────────────────────────────────────
export const addRideHistory = async (userId, ride) => {
  await addDoc(collection(db, 'users', userId, 'rideHistory'), {
    ...ride, bookedAt: serverTimestamp()
  });
};

export const getRideHistory = async (userId) => {
  const snap = await getDocs(
    query(collection(db, 'users', userId, 'rideHistory'), orderBy('bookedAt', 'desc'), limit(20))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ── User Profile ──────────────────────────────────────────────────
export const createUserProfile = async (userId, data) => {
  try {
    await setDoc(doc(db, 'users', userId), {
      ...data,
      createdAt: serverTimestamp(),
      totalSaved: 0,
      totalRides: 0
    }, { merge: true });
  } catch (error) {
    console.error("Firestore write failed:", error);
  }
};

export const getUserProfile = async (userId) => {
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
};

export const updateUserProfile = async (userId, data) => {
  await updateDoc(doc(db, 'users', userId), { ...data, updatedAt: serverTimestamp() });
};
