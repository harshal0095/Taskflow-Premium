// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBWcyrw6jxNlSaf9Oh4qLSL9YLY_Dgeu_U",
  authDomain: "worker-59cfe.firebaseapp.com",
  projectId: "worker-59cfe",
  storageBucket: "worker-59cfe.firebasestorage.app",
  messagingSenderId: "110205499648",
  appId: "1:110205499648:web:714a8461ffe76d76951be5",
  measurementId: "G-00ZDQRWDBF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
