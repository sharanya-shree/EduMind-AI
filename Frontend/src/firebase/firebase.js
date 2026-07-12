import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBE6Xs7wyj9yE0OU71OGjR2TcS8jcqjzBs",
  authDomain: "edumind-ai-c90e6.firebaseapp.com",
  projectId: "edumind-ai-c90e6",
  storageBucket: "edumind-ai-c90e6.firebasestorage.app",
  messagingSenderId: "827890988033",
  appId: "1:827890988033:web:0b10739f81e335e12cbc00"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);