#!/bin/bash
# Quick Deployment Setup Script for AI Trip Planner
# Run this script to prepare your project for deployment

echo "🚀 AI Trip Planner - Deployment Setup"
echo "======================================="
echo ""

# Step 1: Check if Git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit: AI Trip Planner"
    echo "✅ Git initialized"
else
    echo "✅ Git repository already exists"
fi

# Step 2: Check for environment file
if [ ! -f ".env.local" ]; then
    echo ""
    echo "⚠️  .env.local not found"
    echo "📋 Creating .env.local from template..."
    cp .env.example .env.local
    echo "✅ .env.local created from .env.example"
    echo "   ⚠️  Please edit .env.local and add your API keys"
else
    echo "✅ .env.local already exists"
fi

# Step 3: Install dependencies
echo ""
echo "📥 Installing dependencies..."
if command -v pnpm &> /dev/null; then
    pnpm install
    echo "✅ Dependencies installed with pnpm"
elif command -v npm &> /dev/null; then
    npm install
    echo "✅ Dependencies installed with npm"
else
    echo "❌ No package manager found. Please install Node.js"
    exit 1
fi

# Step 4: Build check
echo ""
echo "🔨 Testing build..."
npm run build
if [ $? -eq 0 ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed. Check errors above."
    exit 1
fi

# Step 5: Summary
echo ""
echo "✅ Deployment setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env.local with your API keys (Clerk, Convex, Google, OpenAI, Arcjet)"
echo "2. Push to GitHub: git push -u origin main"
echo "3. Deploy to Vercel:"
echo "   - Option A: vercel --prod (using Vercel CLI)"
echo "   - Option B: Go to vercel.com and import your GitHub repo"
echo "4. Add environment variables in Vercel dashboard"
echo "5. Configure external services (Clerk domains, Google Cloud, etc.)"
echo ""
echo "📚 See DEPLOYMENT.md for detailed instructions"
