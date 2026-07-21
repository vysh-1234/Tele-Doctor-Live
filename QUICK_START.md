# 🚀 Quick Start - Firebase Integration

## 3-Minute Setup

### 1. Create Firebase Project
- Go to https://console.firebase.google.com/
- Click "Add project" → Enter name → Create

### 2. Get Your Config
- Click Web icon `</>` in Firebase Console
- Register app → Copy the config object

### 3. Update firebase-config.js
Replace the placeholder config in `firebase-config.js` with your actual Firebase config.

### 4. Enable Services
- **Authentication**: Enable Email/Password
- **Firestore Database**: Create database in test mode

### 5. Test It!
Open `index.html` in your browser and check the console for:
```
Firebase initialized successfully!
```

## 📁 New Files Added

1. **firebase-config.js** - Your Firebase configuration
2. **firebase-service.js** - Database operations API
3. **FIREBASE_SETUP_GUIDE.md** - Detailed setup instructions
4. **QUICK_START.md** - This file

## 📝 Updated Files

1. **index.html** - Added Firebase SDK and authentication
2. **appointment.html** - Added Firebase appointment storage

## 🎯 What Works Now

✅ **User Authentication** - Sign up, login, logout, password reset
✅ **Appointment Booking** - Saves to Firebase Firestore
✅ **Real-time Updates** - Changes sync across devices
✅ **Demo Mode** - Works without Firebase (uses localStorage)

## 🔑 Key Features

- **Automatic fallback** to localStorage if Firebase not configured
- **Real-time database** with Firestore
- **Secure authentication** with Firebase Auth
- **Cloud storage** for all user data
- **Cross-device sync** - Data available everywhere

## 📱 Test the App

1. Open `index.html` in a browser
2. Sign up with email and password
3. Login to access the dashboard
4. Book an appointment
5. Check Firebase Console → Firestore to see your data!

## 🆘 Troubleshooting

**App says "Firebase not configured"?**
- You need to update `firebase-config.js` with your actual Firebase project credentials

**Want to test without Firebase?**
- The app automatically falls back to localStorage demo mode

**Need detailed help?**
- See `FIREBASE_SETUP_GUIDE.md` for complete instructions

---

**Ready to deploy?** Follow the "Going to Production" section in the setup guide!