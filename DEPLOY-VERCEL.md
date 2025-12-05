# Deploy to Vercel - Step by Step Guide

## ✅ Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `fitness-architect` (or any name you prefer)
4. Description: "AI-powered fitness workout planner"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README, .gitignore, or license (we already have these)
7. Click **"Create repository"**

## ✅ Step 2: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Run these in your terminal:

```bash
cd /Users/california/fitness-architect

# Add the remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/fitness-architect.git

# Rename branch to main (if needed)
git branch -M main

# Push your code
git push -u origin main
```

**Note:** If you haven't set up GitHub authentication, you may need to:
- Use a Personal Access Token instead of password
- Or set up SSH keys
- Or use GitHub CLI: `gh auth login`

## ✅ Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"** or **"Log In"**
3. Choose **"Continue with GitHub"** (recommended)
4. Authorize Vercel to access your GitHub account
5. Click **"Add New Project"**
6. Find and select your `fitness-architect` repository
7. Click **"Import"**

## ✅ Step 4: Configure Environment Variables

**This is critical!** Your app needs these environment variables to work:

1. In the Vercel project setup, scroll down to **"Environment Variables"**
2. Add these three variables:

   **Variable 1:**
   - Name: `VITE_FIREBASE_CONFIG`
   - Value: `{"apiKey":"AIzaSyDozUxDevZThLALMgH4M7Fcub4wsB1HHFo","authDomain":"personal-trainer-46fb2.firebaseapp.com","projectId":"personal-trainer-46fb2","storageBucket":"personal-trainer-46fb2.firebasestorage.app","messagingSenderId":"1020908327218","appId":"1:1020908327218:web:4a3d4e166d4ab4d449072b","measurementId":"G-7RE62RRLLY"}`
   - Environment: Select all (Production, Preview, Development)

   **Variable 2:**
   - Name: `VITE_APP_ID`
   - Value: `1:1020908327218:web:4a3d4e166d4ab4d449072b`
   - Environment: Select all

   **Variable 3:**
   - Name: `VITE_GEMINI_API_KEY`
   - Value: `AIzaSyDXwZ8jo9y4Ov0L0kp-UiIQpty7VL_uvMw`
   - Environment: Select all

3. Click **"Deploy"**

## ✅ Step 5: Wait for Deployment

- Vercel will build your app (takes 1-2 minutes)
- You'll see build logs in real-time
- When done, you'll get a URL like: `https://fitness-architect.vercel.app`

## ✅ Step 6: Test Your Deployed App

1. Click the deployment URL
2. Your app should load!
3. Test the Quick Builder and AI Coach features

## 🔄 Updating Your App

Every time you push to GitHub, Vercel will automatically:
- Detect the changes
- Build a new version
- Deploy it

You can also manually trigger deployments from the Vercel dashboard.

## 🎉 You're Done!

Your app is now live and shareable! Share the Vercel URL with anyone.

---

## Troubleshooting

### Build Fails
- Check the build logs in Vercel dashboard
- Make sure all environment variables are set
- Verify your code has no syntax errors

### App Doesn't Work
- Double-check environment variables are set correctly
- Make sure Firebase services are enabled (Firestore, Anonymous Auth)
- Check browser console for errors

### Need Help?
- Vercel docs: https://vercel.com/docs
- Check the build logs for specific error messages

