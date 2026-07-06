# Deployment Checklist

Use this checklist to ensure everything is ready for production deployment.

## Pre-Deployment ✓

### Local Development
- [ ] All features working locally
- [ ] No console errors in browser
- [ ] All API integrations tested
- [ ] Database schema deployed with Convex

### Code Quality
- [ ] No TypeScript errors: `npm run build` passes
- [ ] Linting passes: `npm run lint`
- [ ] Environment variables configured in `.env.local`
- [ ] Sensitive data removed from code

### Version Control
- [ ] Git initialized: `git init`
- [ ] `.env.local` in `.gitignore`
- [ ] `.gitignore` properly configured
- [ ] All changes committed
- [ ] Repository pushed to GitHub

## Service Accounts ✓

### Clerk Authentication
- [ ] Clerk account created (https://clerk.com)
- [ ] Application created in Clerk dashboard
- [ ] Publishable Key obtained: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- [ ] Secret Key obtained: `CLERK_SECRET_KEY`
- [ ] Sign-in URL configured: `/sign-in`
- [ ] Sign-up URL configured: `/sign-up`

### Google Cloud
- [ ] Google Cloud project created
- [ ] Places API enabled
- [ ] Generative Language API enabled
- [ ] Places API Key obtained: `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY`
- [ ] Generative AI Key obtained: `NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY`
- [ ] API keys restricted to your domain

### Convex Backend
- [ ] Convex account created (https://convex.dev)
- [ ] Project deployed: `npx convex deploy`
- [ ] Deployment URL obtained: `NEXT_PUBLIC_CONVEX_URL`
- [ ] Deployment name obtained: `CONVEX_DEPLOYMENT`
- [ ] Database schema properly defined in `convex/`

### OpenAI (if using GPT)
- [ ] OpenAI account created
- [ ] API key obtained: `OPENAI_API_KEY`
- [ ] Usage limits configured
- [ ] Billing enabled

### Arcjet Security
- [ ] Arcjet account created (https://arcjet.com)
- [ ] Site configured for your domain
- [ ] API key obtained: `ARCJET_KEY`

## Vercel Deployment ✓

### Vercel Setup
- [ ] Vercel account created (https://vercel.com)
- [ ] GitHub account connected to Vercel
- [ ] Repository pushed to GitHub (public or private)

### Environment Variables in Vercel
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` added
- [ ] `CLERK_SECRET_KEY` added
- [ ] `NEXT_PUBLIC_CONVEX_URL` added
- [ ] `CONVEX_DEPLOYMENT` added
- [ ] `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` added
- [ ] `NEXT_PUBLIC_GOOGLE_GENERATIVE_AI_API_KEY` added
- [ ] `OPENAI_API_KEY` added (if applicable)
- [ ] `ARCJET_KEY` added

### Vercel Project Configuration
- [ ] Framework preset: Next.js
- [ ] Root directory: `./`
- [ ] Build command: `next build` (auto-detected)
- [ ] Install command: `npm install` or `pnpm install`

## Post-Deployment ✓

### Service Configuration
- [ ] Clerk domain updated with Vercel URL
- [ ] Google Cloud API keys restrictions applied
- [ ] Arcjet site configured with production domain
- [ ] Convex production deployment verified

### Testing
- [ ] Deployment successful (no build errors)
- [ ] Sign-in/Sign-up works
- [ ] Database operations work (create trip, etc.)
- [ ] Google Places API works (search places)
- [ ] AI features work (generate itineraries)
- [ ] Images load correctly

### Monitoring
- [ ] Set up Vercel deployment notifications
- [ ] Monitor build logs for errors
- [ ] Check application logs regularly
- [ ] Test critical user flows weekly

## Custom Domain (Optional) ✓

- [ ] Domain purchased or transferred
- [ ] Domain added to Vercel dashboard
- [ ] DNS records configured
- [ ] SSL certificate provisioned (automatic)
- [ ] Clerk domains updated
- [ ] Google API key restrictions updated
- [ ] Arcjet configuration updated

## Performance Optimization ✓

- [ ] Next.js caching configured
- [ ] Image optimization enabled (configured in next.config.ts)
- [ ] Database indexes created in Convex
- [ ] API rate limiting configured (Arcjet)
- [ ] CDN caching headers set

## Security Hardening ✓

- [ ] No secrets in source code
- [ ] All sensitive data in environment variables
- [ ] API keys have appropriate restrictions
- [ ] Arcjet security rules configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented

## Maintenance ✓

- [ ] Set up dependency update schedule
- [ ] Plan for database backups (Convex handles this)
- [ ] Monitor API usage and costs
- [ ] Review security logs regularly
- [ ] Plan for scaling if needed

---

## Troubleshooting

If something fails during deployment, check:

1. **Build fails**
   - Run `npm run build` locally to replicate
   - Check TypeScript errors
   - Verify all dependencies installed

2. **API keys not working**
   - Verify keys in Vercel dashboard
   - Check API restrictions
   - Ensure APIs are enabled in service dashboards

3. **Clerk not working**
   - Verify domain in Clerk dashboard
   - Check redirect URLs
   - Review Clerk logs

4. **Database connection issues**
   - Verify Convex URL and deployment name
   - Run `npx convex deploy` again
   - Check Convex dashboard status

5. **Images not loading**
   - Verify remote patterns in next.config.ts
   - Check image URLs in browser DevTools

---

**Last Updated**: 2026-07-06
**Status**: Ready for Deployment ✅
