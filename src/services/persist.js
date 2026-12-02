// Per-user reads from Firestore (users/{uid}). The plan is written only by the server (api/paypal-capture.js).
import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getPersistedItem(key, fallback) {
  const user = auth.currentUser;
  if (!user) return fallback;
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    const value = snap.exists() ? snap.data()[key] : undefined;
    return value === undefined ? fallback : value;
  } catch (error) {
    console.error("Error reading user data:", error);
    return fallback;
  }
}

// Kept so old imports don't break. The plan can no longer be changed from the browser.
export async function setPersistedItem() {
  console.warn("setPersistedItem is disabled: plan changes happen on the server.");
}
