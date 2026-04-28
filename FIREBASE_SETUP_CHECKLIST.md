# Firebase Setup Checklist

## ⚠️ IMPORTANT: Complete These Steps First!

Your Firebase project needs to be properly configured before the app will work.

## 1. Enable Firebase Authentication

1. Go to: https://console.firebase.google.com/project/sk-profiling-ff4cb/authentication
2. Click "Get Started" (if first time)
3. Go to "Sign-in method" tab
4. Click on "Email/Password"
5. Toggle **Enable** to ON
6. Click "Save"

✅ This fixes the `auth/configuration-not-found` error

## 2. Create Firestore Database

1. Go to: https://console.firebase.google.com/project/sk-profiling-ff4cb/firestore
2. Click "Create database"
3. Select "Start in test mode" (for development)
4. Choose your location (e.g., asia-southeast1 for Philippines)
5. Click "Enable"

### Add Security Rules (After Creating Database)

Go to the "Rules" tab and paste this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click "Publish"

## 3. Enable Firebase Storage

1. Go to: https://console.firebase.google.com/project/sk-profiling-ff4cb/storage
2. Click "Get started"
3. Select "Start in test mode"
4. Click "Next"
5. Choose your location (same as Firestore)
6. Click "Done"

### Add Storage Rules (After Creating Storage)

Go to the "Rules" tab and paste this:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click "Publish"

## 4. Verify Configuration

After completing the above steps:

1. Refresh your browser at http://localhost:5175/
2. Try to register a new account
3. You should be able to create an account successfully

## Quick Links

- **Firebase Console**: https://console.firebase.google.com/project/sk-profiling-ff4cb
- **Authentication**: https://console.firebase.google.com/project/sk-profiling-ff4cb/authentication
- **Firestore**: https://console.firebase.google.com/project/sk-profiling-ff4cb/firestore
- **Storage**: https://console.firebase.google.com/project/sk-profiling-ff4cb/storage

## Troubleshooting

### Error: auth/configuration-not-found
- **Solution**: Enable Email/Password authentication (Step 1)

### Error: Missing or insufficient permissions
- **Solution**: Check Firestore security rules (Step 2)

### Error: Storage upload failed
- **Solution**: Enable Storage and check rules (Step 3)

## After Setup

Once all services are enabled:

1. Register your first account at http://localhost:5175/
2. The account will be created with "youth" role by default
3. To make an account admin:
   - Go to Firestore Database
   - Find the user in the "users" collection
   - Edit the "role" field from "youth" to "admin"

## Test Credentials

After registration, you can use these for testing:
- Email: admin@skbanus.com
- Password: admin123456
- (You need to register this account first)

---

**Status**: ⏳ Waiting for Firebase services to be enabled

Once you complete these steps, the app will work perfectly! 🎉
