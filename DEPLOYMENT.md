# Deployment Guide for AI Trip Planner

This guide covers deploying your Next.js AI Trip Planner application with Convex backend, Clerk authentication, and various APIs.

## Project Overview

- **Framework**: Next.js 15.4.4
- **Backend**: Convex
- **Authentication**: Clerk
- **APIs Used**: Google Places, Google Generative AI, OpenAI
- **Security**: Arcjet
- **Recommended Deployment**: Vercel

## Prerequisites

Before deployment, ensure you have:

1. **GitHub Account** - for version control
2. **Vercel Account** - for hosting
3. **API Keys** from:
   - Clerk (authentication)
   - Google Cloud (Places API, Generative AI)
   - OpenAI (if using GPT models)
   - Convex (backend)
   - Arcjet (security)

## Step 1: Prepare Your Repository

### 1.1 Initialize Git (if not already done)
```bash
cd c:\Users\ASUS\ai-trip-planner
git init
git add .
git commit -m "Initial commit: AI Trip Planner"
```

### 1.2 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-trip-planner.git
git branch -M main
git push -u origin main
```

## Step 2: Set Up Environment Variables

Create a `.env.local` file in the project root:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Convex Backend
NEXT_PUBLIC_CONVEX_URL=your_convex_deployment_url
CONVEX_DEPLOYMENT=your_convex_deployment_name

# Google APIs
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key
NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY=your_google_generative_ai_key

# OpenAI (optional, if using GPT models)
OPENAI_API_KEY=your_openai_api_key

# Arcjet Security
ARCJET_KEY=your_arcjet_key

# Database or other services as needed
```

### Important Notes:
- **NEXT_PUBLIC_*** variables are exposed to the browser (only non-sensitive keys)
- Other variables are server-only
- Create `.env.local` for local development (not committed to git)

## Step 3: Set Up Convex Backend

### 3.1 Initialize Convex Deployment
```bash
npx convex deploy
```

This will:
- Create a Convex project
- Deploy your schema and functions
- Generate deployment URL and credentials

### 3.2 Save Convex Credentials
After deployment, save your:
- `NEXT_PUBLIC_CONVEX_URL`
- `CONVEX_DEPLOYMENT`

## Step 4: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Sign in with your GitHub account
3. Click "Add New..." → "Project"
4. Select your `ai-trip-planner` repository
5. Configure project settings:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `next build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)

6. Add Environment Variables in Vercel:
   - Go to "Settings" → "Environment Variables"
   - Add all variables from your `.env.local`:
     - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
     - `CLERK_SECRET_KEY`
     - `NEXT_PUBLIC_CONVEX_URL`
     - `CONVEX_DEPLOYMENT`
     - `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY`
     - `NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY`
     - `OPENAI_API_KEY`
     - `ARCJET_KEY`

7. Click "Deploy"
8. Wait for deployment to complete (usually 3-5 minutes)

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Follow the prompts to configure your project
# Add environment variables when prompted
```

## Step 5: Configure External Services

### 5.1 Clerk Configuration
1. Go to [dashboard.clerk.com](https://dashboard.clerk.com)
2. Select your application
3. Go to "Domains" and add your Vercel URL:
   - Add `https://your-app-name.vercel.app`

### 5.2 Google Cloud APIs
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Ensure these APIs are enabled:
   - Places API
   - Generative Language API
3. Create API keys with appropriate restrictions:
   - Restrict to your Vercel domain

### 5.3 Arcjet Security
1. Go to [arcjet.com](https://arcjet.com)
2. Set up your site with your Vercel domain
3. Copy your Arcjet key to Vercel environment variables

### 5.4 Convex Configuration (if needed)
1. Go to [dashboard.convex.dev](https://dashboard.convex.dev)
2. Configure your production deployment URL in Vercel settings

## Step 6: Test Your Deployment

After deployment completes:

1. **Test Authentication**
   - Visit your site's `/sign-in` page
   - Verify Clerk login works

2. **Test Backend**
   - Create a new trip to verify Convex backend
   - Check database operations

3. **Test APIs**
   - Search for places to verify Google Places API
   - Generate itineraries to verify AI APIs

4. **Check Logs**
   - In Vercel dashboard, go to "Deployments" → "Logs"
   - Review for any errors

## Step 7: Set Up Continuous Deployment

Your project is automatically set up for CI/CD:

- **On every push to main**: Vercel automatically builds and deploys
- **Automatic previews**: Each PR gets a preview deployment
- **Automatic rollback**: Failed deployments won't go live

## Troubleshooting

### Build Fails
```bash
# Check for build errors locally
npm run build

# Clear cache and rebuild
vercel env pull
npm run build
```

### Environment Variables Not Working
- Ensure variables are added to Vercel dashboard (not just `.env.local`)
- Prefix public variables with `NEXT_PUBLIC_`
- Redeploy after changing environment variables

### API Keys Not Working
- Verify keys are correct in Vercel dashboard
- Check API restrictions in respective dashboards
- Ensure APIs are enabled (Google Cloud, Arcjet, etc.)

### Convex Connection Issues
- Verify `NEXT_PUBLIC_CONVEX_URL` is correct
- Run `npx convex deploy` to ensure backend is deployed
- Check Convex dashboard for deployment status

## Performance Optimization

1. **Enable Image Optimization**
   - Already configured in `next.config.ts`
   - Remote patterns set for Unsplash and Google Places

2. **Enable Next.js Caching**
   - Set `Cache-Control` headers in route handlers
   - Use ISR (Incremental Static Regeneration) for static content

3. **Monitor Performance**
   - Use Vercel Analytics for insights
   - Check Core Web Vitals in Vercel dashboard

## Security Checklist

- ✅ All sensitive keys in environment variables
- ✅ `NEXT_PUBLIC_` prefix only for non-sensitive keys
- ✅ `.env.local` added to `.gitignore`
- ✅ API key restrictions enabled in respective dashboards
- ✅ Arcjet security middleware configured
- ✅ CORS properly configured

## Domain Setup (Optional)

To use a custom domain:

1. In Vercel dashboard, go to "Settings" → "Domains"
2. Add your domain (e.g., `mytripplanner.com`)
3. Update DNS records as instructed by Vercel
4. Update Clerk dashboard with new domain

## Monitoring & Maintenance

- Set up Vercel alerts for build failures
- Monitor API usage in respective dashboards
- Review logs weekly for errors
- Keep dependencies updated: `npm update`

## Additional Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/app/building-your-application/deploying)
- [Vercel Documentation](https://vercel.com/docs)
- [Convex Deployment Guide](https://docs.convex.dev/deployment)
- [Clerk Deployment Guide](https://clerk.com/docs/deployments/overview)

## Support

If you encounter deployment issues:

1. Check Vercel logs: Dashboard → Deployments → Functions/Build
2. Review error messages in browser console
3. Check respective API provider dashboards
4. Visit community forums for your services
