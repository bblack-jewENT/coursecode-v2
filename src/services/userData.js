import { auth, db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const userRef = () => (auth.currentUser ? doc(db, "users", auth.currentUser.uid) : null);

export async function loadCloudProgress() {
  const ref = userRef();
  if (!ref) return {};
  try {
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data().progress || {} : {};
  } catch {
    return {};
  }
}

// entries = { "quiz-1-2": { score, total } }  (merged into the saved map)
export async function saveCloudProgress(entries) {
  const ref = userRef();
  if (!ref) return;
  try {
    await setDoc(ref, { progress: entries }, { merge: true });
  } catch (e) {
    console.error("Could not save progress:", e);
  }
}

export async function saveSubmission(key, data) {
  const user = auth.currentUser;
  if (!user) return false;
  try {
    await setDoc(doc(db, "users", user.uid, "submissions", key), { ...data, uid: user.uid });
    return true;
  } catch {
    return false;
  }
}

export async function createCertificate(course) {
  const user = auth.currentUser;
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const data = { course, name: user.displayName || user.email, uid: user.uid, date: new Date().toISOString() };
  await setDoc(doc(db, "certificates", id), data);
  return { id, ...data };
}

export async function getCertificate(id) {
  const snap = await getDoc(doc(db, "certificates", id));
  return snap.exists() ? snap.data() : null;
}
