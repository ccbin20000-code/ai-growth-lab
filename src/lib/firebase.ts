import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type Auth, type User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function getFirebaseServices(): {
  configured: boolean;
  auth: Auth | null;
  db: Firestore | null;
} {
  if (!isFirebaseConfigured()) {
    return { configured: false, auth: null, db: null };
  }
  if (!appInstance) {
    appInstance = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);
  }
  return { configured: true, auth: authInstance, db: dbInstance };
}

export async function signInWithFirebaseGoogle(): Promise<User> {
  const { configured, auth } = getFirebaseServices();
  if (!configured || !auth) {
    throw new Error('Firebase 환경변수(VITE_FIREBASE_*)가 설정되어 있지 않아 클라우드 로그인을 사용할 수 없습니다.');
  }
  const provider = new GoogleAuthProvider();
  const res = await signInWithPopup(auth, provider);
  return res.user;
}

export async function signOutFirebase(): Promise<void> {
  const { configured, auth } = getFirebaseServices();
  if (configured && auth) {
    await signOut(auth);
  }
}

export async function syncFamilyStateToCloud(uid: string, stateJson: string): Promise<void> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) return;
  await setDoc(doc(db, 'users', uid), {
    updatedAt: new Date().toISOString(),
    snapshot: stateJson,
  }, { merge: true });
}

export async function loadFamilyStateFromCloud(uid: string): Promise<string | null> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return typeof data?.snapshot === 'string' ? data.snapshot : null;
}
