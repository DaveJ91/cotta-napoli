import { initializeApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

// Same Firebase project as the Napoli map app. The web config is public by design;
// access is controlled by firestore.rules. Slice Match only touches
// pizza_swipe_sessions/napoli-2027/swipes.
const firebaseConfig = {
  apiKey: "AIzaSyCqyeTkKCnH1o4nxWEW1PmD8d2CMOASU5I",
  authDomain: "napoli-map-davej91.firebaseapp.com",
  projectId: "napoli-map-davej91",
  storageBucket: "napoli-map-davej91.firebasestorage.app",
  messagingSenderId: "1026927478270",
  appId: "1:1026927478270:web:c25cab93a2a6a7f20fecaf",
};

export const SWIPES_PATH = ["pizza_swipe_sessions", "napoli-2027", "swipes"] as const;

const app = initializeApp(firebaseConfig);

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
