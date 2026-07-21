// Firebase Configuration and Initialization
// Replace the config values below with your own Firebase project credentials

// Step 1: Go to https://console.firebase.google.com/
// Step 2: Create a new Firebase project
// Step 3: Register your web app in the project settings
// Step 4: Copy your Firebase config object and replace the values below

const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "your-project-id.firebaseapp.com",
    databaseURL: "https://your-project-id-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890",
    measurementId: "G-XXXXXXXXXX"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const realtimeDb = firebase.database();

// Export for use in other files
window.firebaseApp = firebase;
window.firebaseAuth = auth;
window.firebaseDb = db;
window.firebaseRealtimeDb = realtimeDb;

console.log('Firebase initialized successfully!');