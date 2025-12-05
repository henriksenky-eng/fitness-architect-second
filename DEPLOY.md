# How to Share Your Fitness Architect App

## Option 1: Deploy to Vercel (Recommended - Easiest)

### Steps:

1. **Push your code to GitHub:**
   ```bash
   cd /Users/california/fitness-architect
   git init
   git add .
   git commit -m "Initial commit"
   # Create a new repository on GitHub, then:
   git remote add origin https://github.com/YOUR_USERNAME/fitness-architect.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "Add New Project"
   - Import your GitHub repository
   - **Add Environment Variables:**
     - `VITE_FIREBASE_CONFIG` - Your Firebase config JSON string
     - `VITE_APP_ID` - Your Firebase App ID
     - `VITE_GEMINI_API_KEY` - Your Gemini API key
   - Click "Deploy"
   - Your app will be live at `https://your-app-name.vercel.app`

### Important Notes:
- ⚠️ **Never commit your `.env` file** - It's already in `.gitignore`
- ✅ Add environment variables in Vercel's dashboard (Settings → Environment Variables)
- ✅ Vercel automatically builds and deploys on every push to GitHub

---

## Option 2: Deploy to Netlify

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Sign up/login
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository
   - **Build settings:**
     - Build command: `npm run build`
     - Publish directory: `dist`
   - **Add Environment Variables:**
     - Go to Site settings → Environment variables
     - Add the same variables as Vercel
   - Click "Deploy site"

---

## Option 3: Deploy to Firebase Hosting

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

2. **Initialize Firebase Hosting:**
   ```bash
   cd /Users/california/fitness-architect
   firebase init hosting
   ```
   - Select your existing project: `personal-trainer-46fb2`
   - Public directory: `dist`
   - Single-page app: Yes
   - Overwrite index.html: No

3. **Build and Deploy:**
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

4. **Set Environment Variables:**
   - Firebase Hosting doesn't support environment variables directly
   - You'll need to use Firebase Functions or a different approach
   - **Alternative:** Use Vercel or Netlify for easier env var management

---

## Option 4: Share the Code (GitHub)

### Public Repository:
1. Create a public GitHub repository
2. Push your code (without `.env` file)
3. Share the repository link
4. Others can clone and set up their own environment

### Private Repository:
1. Create a private GitHub repository
2. Add collaborators
3. They can clone and set up locally

---

## Security Considerations

### ⚠️ Important:
- **Never share your `.env` file** - It contains sensitive API keys
- **Never commit `.env` to Git** - It's already in `.gitignore`
- **Set up environment variables** on your hosting platform
- **Monitor API usage** - Your Gemini API key has usage limits
- **Consider rate limiting** - Prevent abuse of your API keys

### For Production:
- Set up Firebase security rules for Firestore
- Consider using Firebase App Check to prevent abuse
- Monitor your API usage and costs
- Set up billing alerts

---

## Quick Share Options

### Share Locally (Same Network):
1. Find your local IP:
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```
2. Start dev server with network access:
   ```bash
   npm run dev -- --host
   ```
3. Share the URL: `http://YOUR_IP:5173`

### Share via ngrok (Temporary Public URL):
1. Install ngrok: `brew install ngrok` (Mac) or download from ngrok.com
2. Start your dev server: `npm run dev`
3. In another terminal: `ngrok http 5173`
4. Share the ngrok URL (e.g., `https://abc123.ngrok.io`)

---

## Recommended Approach

**For sharing with others:** Use **Vercel** - it's the easiest and handles environment variables well.

**For development/testing:** Use **ngrok** for quick temporary sharing.

**For open source:** Push to **GitHub** as a public repository.

