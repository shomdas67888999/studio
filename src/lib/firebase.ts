import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// IMPORTANT: CONFIGURE FIREBASE HERE
// To get these details, create a new web project in your Firebase console.
const firebaseConfig = {
  apiKey: "AIzaSyAjBQ8v-oQ9i5iTdafM7pghTxO1H3mKYiU",
  authDomain: "call-app-51032.firebaseapp.com",
  databaseURL: "https://call-app-51032-default-rtdb.firebaseio.com",
  projectId: "call-app-51032",
  storageBucket: "call-app-51032.firebasestorage.app",
  messagingSenderId: "435146348295",
  appId: "1:435146348295:web:b8f0ebb9dcbda7d38017a2",
  measurementId: "G-7R0SJ0PM23"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getDatabase(app);

export { app, auth, db };
