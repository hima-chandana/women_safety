import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyBkifZGN64ZSMPz8LubxfDPgqHLtgSSlkw",
    authDomain: "empowerg-a2e48.firebaseapp.com",
    projectId: "empowerg-a2e48",
    storageBucket: "empowerg-a2e48.firebasestorage.app",
    messagingSenderId: "110259541977",
    appId: "1:110259541977:web:c0623b14b287176b296bc8",
    measurementId: "G-9NGN3SSQ2H"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
