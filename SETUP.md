# Setup Guide: Adding Firebase and Gemini API Keys

This guide will walk you through getting your API keys and setting up the `.env` file.

## Step 1: Get Your Firebase Configuration

### Option A: If you already have a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click the gear icon ⚙️ next to "Project Overview"
4. Select **"Project settings"**
5. Scroll down to **"Your apps"** section
6. If you don't have a web app yet:
   - Click the **`</>`** (web) icon
   - Register your app with a nickname (e.g., "Fitness Architect")
   - Click "Register app"
7. Copy the `firebaseConfig` object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

8. **Enable Firestore Database:**
   - In Firebase Console, go to "Build" → "Firestore Database"
   - Click "Create database"
   - Start in "test mode" (for development)
   - Choose a location close to you

9. **Enable Anonymous Authentication:**
   - Go to "Build" → "Authentication"
   - Click "Get started"
   - Go to "Sign-in method" tab
   - Enable "Anonymous" authentication

### Option B: Create a new Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter a project name (e.g., "Fitness Architect")
4. Follow the setup wizard
5. Then follow Option A steps 3-9 above

---

## Step 2: Get Your Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey) or [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click **"Create API Key"** or **"Get API Key"**
4. Copy the API key (it will look like: `AIzaSy...`)

**Note:** You may need to:
- Create a new Google Cloud project if prompted
- Enable the Gemini API in your project

---

## Step 3: Create Your `.env` File

1. In the project folder (`/Users/california/fitness-architect`), create a file named `.env`
2. Copy the template below and fill in your values:

```env
# Firebase Configuration
# Replace the entire JSON object below with your Firebase config
VITE_FIREBASE_CONFIG='{"apiKey":"YOUR_API_KEY_HERE","authDomain":"your-project.firebaseapp.com","projectId":"your-project-id","storageBucket":"your-project.appspot.com","messagingSenderId":"123456789","appId":"1:123456789:web:abc123"}'

# Firebase App ID (copy the "appId" value from above)
VITE_APP_ID=1:123456789:web:abc123

# Google Gemini API Key
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

# Optional: Leave empty unless you have a custom auth token
VITE_INITIAL_AUTH_TOKEN=
```

### Example `.env` file:

```env
VITE_FIREBASE_CONFIG='{"apiKey":"AIzaSyAbc123xyz","authDomain":"my-fitness-app.firebaseapp.com","projectId":"my-fitness-app","storageBucket":"my-fitness-app.appspot.com","messagingSenderId":"987654321","appId":"1:987654321:web:def456"}'
VITE_APP_ID=1:987654321:web:def456
VITE_GEMINI_API_KEY=AIzaSyGeminiKey123
VITE_INITIAL_AUTH_TOKEN=
```

---

## Step 4: Verify Your Setup

1. Make sure your `.env` file is in the root of the project (same folder as `package.json`)
2. The `.env` file should NOT be committed to git (it's already in `.gitignore`)
3. Restart your dev server if it's running:
   ```bash
   # Stop the server (Ctrl+C), then:
   npm run dev
   ```

---

## Troubleshooting

### "Firebase: Error (auth/configuration-not-found)"
- Make sure your `VITE_FIREBASE_CONFIG` is a valid JSON string
- Check that all quotes are properly escaped
- The entire config should be wrapped in single quotes

### "API key not valid"
- For Firebase: Make sure you copied the entire config object
- For Gemini: Make sure you copied the full API key without extra spaces

### "Firestore permission denied"
- Make sure you've enabled Firestore Database in Firebase Console
- Check that Anonymous Authentication is enabled

### Still having issues?
- Make sure there are no extra spaces in your `.env` file
- Don't add quotes around the values (except for the JSON config)
- Restart your terminal/IDE after creating the `.env` file

