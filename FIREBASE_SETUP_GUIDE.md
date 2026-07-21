# Firebase Setup Guide for Tele Doctor Live

This guide will help you connect your Tele Doctor Live application to Firebase for real-time database, authentication, and cloud storage.

## 📋 Prerequisites

- A Google account
- Basic understanding of JavaScript
- Your Tele Doctor Live project files

## 🚀 Step-by-Step Setup

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., "tele-doctor-live")
4. Click **Continue**
5. (Optional) Enable Google Analytics
6. Click **Create project**
7. Wait for the project to be created, then click **Continue**

### Step 2: Register Your Web App

1. In the Firebase Console, click the **Web icon** (`</>`) to add a web app
2. Register your app with a nickname (e.g., "Tele Doctor Live Web")
3. **Copy the Firebase configuration object** - you'll need this!
4. Click **Register app**

### Step 3: Update Firebase Configuration

1. Open `firebase-config.js` in your project
2. Replace the placeholder configuration with your copied config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project-id.firebaseapp.com",
    databaseURL: "https://your-project-id-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890",
    measurementId: "G-XXXXXXXXXX"
};
```

3. Save the file

### Step 4: Enable Authentication

1. In Firebase Console, go to **Build** → **Authentication**
2. Click **Get started**
3. Enable **Email/Password** sign-in method:
   - Click on **Email/Password**
   - Toggle **Enable**
   - Click **Save**
4. (Optional) Enable other providers like Google, Facebook, etc.

### Step 5: Set Up Firestore Database

1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select a location closest to your users
5. Click **Enable**

### Step 6: Configure Security Rules

#### For Authentication (Email/Password):

Go to **Authentication** → **Templates** and ensure Email/Password is enabled.

#### For Firestore Database:

Go to **Firestore Database** → **Rules** and update the rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Appointments: users can read/write their own appointments
    match /appointments/{appointmentId} {
      allow read, write: if request.auth != null && 
                           request.resource.data.patientId == request.auth.uid;
    }
    
    // Medical records: users can read/write their own records
    match /medical_records/{recordId} {
      allow read, write: if request.auth != null && 
                           request.resource.data.patientId == request.auth.uid;
    }
    
    // Payments: users can read their own payments, write with proper validation
    match /payments/{paymentId} {
      allow read: if request.auth != null && request.resource.data.patientId == request.auth.uid;
      allow write: if request.auth != null && 
                     request.resource.data.patientId == request.auth.uid;
    }
  }
}
```

Click **Publish** to save the rules.

### Step 7: Test Your Connection

1. Open your `index.html` in a browser
2. Open browser developer tools (F12)
3. Check the console - you should see:
   ```
   Firebase initialized successfully!
   Firebase Service initialized!
   Firebase connected to: https://your-project-id-default-rtdb.firebaseio.com/
   ```

### Step 8: Create a Test User

1. Open your app in the browser
2. Go to the Sign Up form
3. Create a test account with email and password
4. Check Firebase Console → Authentication → Users
5. You should see your new user!

## 📊 Firestore Data Structure

Your app will use these collections:

### `users`
```javascript
{
  uid: "user123",
  email: "user@example.com",
  username: "john_doe",
  phone: "+1234567890",
  createdAt: "2024-01-01T00:00:00.000Z",
  lastLogin: "2024-01-02T00:00:00.000Z",
  profileComplete: true
}
```

### `appointments`
```javascript
{
  patientId: "user123",
  patientName: "John Doe",
  patientPhone: "+1234567890",
  patientEmail: "user@example.com",
  patientAge: 30,
  doctor: {
    id: 1,
    name: "Dr. Sarah Johnson",
    specialty: "General Physician",
    fee: 500
  },
  location: {
    id: 1,
    name: "Tele Doctor Live - Main Clinic",
    address: "123 Health Street"
  },
  date: "2024-01-15",
  time: {
    timeString: "10:00",
    hour: 10,
    minute: 0
  },
  status: "confirmed",
  timestamp: "2024-01-01T10:00:00.000Z"
}
```

### `medical_records`
```javascript
{
  patientId: "user123",
  patientName: "John Doe",
  reportType: "blood-test",
  symptoms: "Headache, fever",
  medicalHistory: "Diabetes Type 2",
  analysis: {
    summary: "Analysis complete...",
    concerns: "Minor concerns...",
    recommendations: "Recommendations...",
    nextSteps: "Next steps..."
  },
  createdAt: "2024-01-01T10:00:00.000Z"
}
```

### `payments`
```javascript
{
  patientId: "user123",
  amount: 500,
  method: "UPI",
  transactionId: "TXN123456",
  status: "completed",
  appointmentId: "appointment123",
  createdAt: "2024-01-01T10:00:00.000Z"
}
```

## 🔧 Testing Your Integration

### Test Authentication

1. **Sign Up**: Create a new account
2. **Login**: Sign in with your credentials
3. **Logout**: Click logout and verify you're redirected
4. **Forgot Password**: Test password reset

### Test Appointments

1. Log in to your app
2. Navigate to appointment booking
3. Fill in details and book an appointment
4. Check Firebase Console → Firestore → appointments collection
5. You should see your new appointment!

### Test Real-time Updates

1. Open your app in two different browsers/tabs
2. Log in with the same account in both
3. Book an appointment in one tab
4. The other tab should automatically update (real-time listener)

## 🚨 Troubleshooting

### Issue: "Firebase not configured" error

**Solution**: Make sure you've updated `firebase-config.js` with your actual Firebase project credentials.

### Issue: Authentication fails

**Solution**: 
1. Check that Email/Password authentication is enabled in Firebase Console
2. Verify your Firebase configuration is correct
3. Check browser console for specific error messages

### Issue: Firestore permission denied

**Solution**: 
1. Make sure you're logged in (authenticated)
2. Check your Firestore security rules
3. Verify the user ID matches the data being accessed

### Issue: App works in demo mode but not with Firebase

**Solution**: 
1. The app has a fallback to localStorage when Firebase isn't configured
2. Check the browser console for Firebase initialization errors
3. Verify all Firebase SDK scripts are loading correctly

## 📈 Going to Production

Before deploying to production:

1. **Update Security Rules**: Make them more restrictive
2. **Enable App Check**: Protect against abuse
3. **Set up Monitoring**: Use Firebase Performance Monitoring
4. **Configure Hosting**: Deploy to Firebase Hosting for best performance
5. **Enable Backup**: Set up automated Firestore backups

### Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize your project
firebase init hosting

# Select your project
# Configure as single-page app: Yes
# Set up automatic builds: No

# Deploy
firebase deploy
```

## 🎉 Success!

Your Tele Doctor Live app is now connected to Firebase! Users can:

- ✅ Sign up and log in securely
- ✅ Book appointments that are saved to the cloud
- ✅ Access their data from any device
- ✅ Experience real-time updates
- ✅ Reset passwords via email

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Data Modeling](https://firebase.google.com/docs/firestore/manage-data/structure-data)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)

## 🆘 Need Help?

If you encounter issues:

1. Check the browser console for error messages
2. Verify your Firebase configuration
3. Review Firebase Console for any alerts
4. Check Firebase status page for outages
5. Consult Firebase documentation

---

**Note**: This app includes a demo mode that uses localStorage when Firebase is not configured. This allows you to test the app's functionality before setting up Firebase.