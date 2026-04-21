import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, doc, getDocFromServer } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Initialize Firestore with settings to resolve "unavailable" errors in containerized/proxy environments.
// Using long polling can stabilize the connection when streaming/WebSockets are intermittent.
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== "(default)" 
  ? firebaseConfig.firestoreDatabaseId 
  : undefined);

// Optional: Initialize Analytics
export const analytics = typeof window !== "undefined" ? isSupported().then(yes => yes ? getAnalytics(app) : null) : null;

// Test connection
export async function testConnection() {
  try {
    const docRef = doc(db, "test", "connection");
    console.log("Testing Firestore connection to:", docRef.path);
    await getDocFromServer(docRef);
    console.log("Firestore connection verified successfully.");
  } catch (error) {
    console.error("Firestore test connection failed:", error);
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}
// Removed immediate call to prevent errors on startup before auth
