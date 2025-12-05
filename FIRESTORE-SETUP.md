# Fix "ERROR SAVING" - Firestore Setup Guide

If you're seeing "ERROR SAVING" in your app, it means Firestore isn't properly configured. Here's how to fix it:

## Quick Fix Steps

### Step 1: Enable Firestore Database

1. Go to [Firebase Console](https://console.firebase.google.com/project/personal-trainer-46fb2/firestore)
2. Click **"Create database"** (if you haven't already)
3. Choose **"Start in test mode"** (for development)
4. Select a **location** (choose one close to you)
5. Click **"Enable"**

### Step 2: Update Firestore Security Rules

1. In Firebase Console, go to **Firestore Database** → **Rules** tab
2. Replace the rules with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /artifacts/{appId}/users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Fallback: allow all reads/writes in test mode (NOT for production!)
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

3. Click **"Publish"**

### Step 3: Enable Anonymous Authentication

1. Go to [Authentication](https://console.firebase.google.com/project/personal-trainer-46fb2/authentication)
2. Click **"Get started"** (if first time)
3. Go to **"Sign-in method"** tab
4. Find **"Anonymous"** in the list
5. Click on it and toggle **"Enable"**
6. Click **"Save"**

## Verify It's Working

1. Refresh your app
2. The "ERROR SAVING" should disappear
3. You should see "Saving..." then "Saved" when you interact with the app
4. Check browser console (F12) - there should be no Firestore errors

## Production Security Rules

For production, use stricter rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/users/{userId}/fitnessData/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Troubleshooting

### Still seeing errors?

1. **Check browser console** (F12 → Console tab) for specific error messages
2. **Verify Firebase config** - Make sure your `.env` file has the correct Firebase config
3. **Check network tab** - See if Firestore requests are being blocked
4. **Verify authentication** - Make sure Anonymous auth is enabled

### Common Errors

- **"permission-denied"** → Firestore rules are too restrictive
- **"unavailable"** → Firestore database not created
- **"auth/operation-not-allowed"** → Anonymous authentication not enabled

## Need Help?

If you're still having issues, check:
- Browser console for specific error messages
- Firebase Console → Firestore → Usage tab to see if database exists
- Firebase Console → Authentication → Users tab to see if anonymous users are being created

