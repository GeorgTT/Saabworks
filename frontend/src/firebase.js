// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDkUsvUleROiDbIhKmPDuo5gvM-EGtx8s8",
    authDomain: "saabworks-39946.firebaseapp.com",
    projectId: "saabworks-39946",
    storageBucket: "saabworks-39946.firebasestorage.app",
    messagingSenderId: "161599012135",
    appId: "1:161599012135:web:f18fbd2e34693d2ff13d02"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;
export const db = getFirestore(app);