#!/bin/bash
echo "=========================================="
echo "Fitness Architect - Environment Setup"
echo "=========================================="
echo ""
echo "This script will help you create your .env file"
echo ""
echo "Step 1: Firebase Configuration"
echo "--------------------------------"
echo "1. Go to: https://console.firebase.google.com/"
echo "2. Select your project (or create one)"
echo "3. Click ⚙️ > Project settings"
echo "4. Scroll to 'Your apps' and click the web icon </>"
echo "5. Copy the firebaseConfig object"
echo ""
read -p "Paste your Firebase config JSON here (or press Enter to skip): " firebase_config
echo ""
echo "Step 2: Firebase App ID"
echo "--------------------------------"
echo "Copy the 'appId' value from your Firebase config"
echo ""
read -p "Enter your Firebase App ID: " app_id
echo ""
echo "Step 3: Gemini API Key"
echo "--------------------------------"
echo "1. Go to: https://makersuite.google.com/app/apikey"
echo "2. Create or copy your API key"
echo ""
read -p "Enter your Gemini API Key: " gemini_key
echo ""
echo "Creating .env file..."
cat > .env << ENVFILE
# Firebase Configuration
VITE_FIREBASE_CONFIG='$firebase_config'

# Firebase App ID
VITE_APP_ID=$app_id

# Google Gemini API Key
VITE_GEMINI_API_KEY=$gemini_key

# Optional: Custom Firebase Auth Token
VITE_INITIAL_AUTH_TOKEN=
ENVFILE
echo ""
echo "✅ .env file created successfully!"
echo ""
echo "Next steps:"
echo "1. Review the .env file to make sure everything is correct"
echo "2. Run: npm install"
echo "3. Run: npm run dev"
