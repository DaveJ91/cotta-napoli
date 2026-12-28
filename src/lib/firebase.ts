import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

// Public Firebase Web config (access is enforced by firestore.rules + Firebase Auth).
const firebaseConfig = {
  apiKey: "AIzaSyCqyeTkKCnH1o4nxWEW1PmD8d2CMOASU5I",
  authDomain: "napoli-map-davej91.firebaseapp.com",
  projectId: "napoli-map-davej91",
  storageBucket: "napoli-map-davej91.firebasestorage.app",
  messagingSenderId: "1026927478270",
  appId: "1:1026927478270:web:c25cab93a2a6a7f20fecaf",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

function createDb(): Firestore {
  try {
    if (typeof indexedDB === "undefined") return getFirestore(app);
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    return getFirestore(app);
  }
}

export const db = createDb();
