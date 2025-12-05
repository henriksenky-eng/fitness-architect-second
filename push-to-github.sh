#!/bin/bash
echo "🚀 Push to GitHub Helper"
echo "========================"
echo ""
echo "I need two pieces of information:"
echo ""
read -p "1. Your GitHub username: " github_username
echo ""
read -p "2. Your repository name (e.g., fitness-architect): " repo_name
echo ""
echo "📋 Repository URL should be:"
echo "   https://github.com/$github_username/$repo_name"
echo ""
read -p "Is this correct? (y/n): " confirm
echo ""

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
  echo "❌ Please run this script again with the correct information."
  exit 1
fi

echo "🔗 Adding GitHub remote..."
git remote add origin https://github.com/$github_username/$repo_name.git 2>/dev/null

if [ $? -ne 0 ]; then
  echo "⚠️  Remote might already exist. Updating..."
  git remote set-url origin https://github.com/$github_username/$repo_name.git
fi

echo "✅ Remote added!"
echo ""
echo "📤 Renaming branch to 'main'..."
git branch -M main 2>/dev/null || echo "Branch already named 'main'"
echo ""
echo "📤 Pushing to GitHub..."
echo ""
echo "You may be prompted for credentials:"
echo "  - If using HTTPS: Use a Personal Access Token (not password)"
echo "  - If using SSH: Make sure your SSH key is set up"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
  echo ""
  echo "✅ Success! Your code is now on GitHub!"
  echo ""
  echo "🌐 View your repository at:"
  echo "   https://github.com/$github_username/$repo_name"
  echo ""
  echo "🚀 Next step: Deploy to Vercel!"
  echo "   Go to: https://vercel.com"
else
  echo ""
  echo "❌ Push failed. Common issues:"
  echo "   1. Authentication - you may need a Personal Access Token"
  echo "   2. Repository doesn't exist or wrong name"
  echo "   3. Network issues"
  echo ""
  echo "💡 Need help? Let me know what error you see!"
fi

