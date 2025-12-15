# Deployment Checklist for DealerDescriptionsPro

## Pre-Deployment Checklist

### 1. Code Preparation ✅
- [x] All "AutoDescriptor" references changed to "DealerDescriptionsPro"
- [ ] Remove debug banner from `/u/generate/page.tsx` (yellow Clerk User ID banner)
- [ ] Test build locally: `npm run build`
- [ ] Fix any build errors or warnings
- [ ] Run production mode locally: `npm start`

### 2. Environment Variables Setup
Ensure these are ready for Vercel:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# Clerk Redirects (REQUIRED - use env vars, not dashboard)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Application URL (used for email redirects and invitations)
NEXT_PUBLIC_APP_URL=https://your-production-domain.com

# OpenAI API
OPENAI_API_KEY=sk-proj-xxxxx

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://pmdutmnacaepwanakfrc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Admin Organization (SynergyMedia)
ADMIN_ORG_ID=org_36cLZU4HAGd4kUckUKLTh41ADbX
NEXT_PUBLIC_ADMIN_ORG_ID=org_36cLZU4HAGd4kUckUKLTh41ADbX
```

### 3. Database Setup
- [ ] Run `SAFE_DATABASE_SCHEMA.sql` in Supabase SQL Editor
- [ ] Verify all tables created: `prompts`, `dealers`, `usage_logs`, `waitlist`
- [ ] Verify default prompt inserted
- [ ] Test database connection from app

### 4. Clerk Configuration
- [ ] Create "SynergyMedia" organization (if not already created)
- [ ] Add your user to SynergyMedia
- [ ] Verify `ADMIN_ORG_ID` and `NEXT_PUBLIC_ADMIN_ORG_ID` match SynergyMedia org ID
- [ ] Update Clerk app name to "DealerDescriptionsPro" (Dashboard → Customize → General)
- [ ] **IMPORTANT:** Configure redirects via environment variables (see step 2), NOT dashboard (deprecated)
- [ ] Add production domain to authorized domains (Dashboard → Configure → Domains)
- [ ] Enable Organizations feature

### 5. Git Repository Setup
- [ ] Initialize git: `git init`
- [ ] Create `.gitignore` (should already exist)
- [ ] Add all files: `git add .`
- [ ] Initial commit: `git commit -m "Initial commit - DealerDescriptionsPro"`
- [ ] Create GitHub repo (public or private)
- [ ] Add remote: `git remote add origin <your-repo-url>`
- [ ] Push to GitHub: `git push -u origin main`

---

## GitHub Setup

### Create New Repository

1. Go to https://github.com/new
2. Repository name: `dealerdescriptionspro` (or your choice)
3. Description: "AI-powered vehicle description generator for auto dealerships"
4. Choose Public or Private
5. **Do NOT** initialize with README (we already have one)
6. Click "Create repository"

### Push Code

```bash
# From your project directory
cd "D:/_data/GDrive/06 CODE/AutoDescriptor"

# Initialize git (if not already)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - DealerDescriptionsPro MVP"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/dealerdescriptionspro.git

# Push to main branch
git push -u origin main
```

---

## Vercel Deployment

### 1. Connect to Vercel

1. Go to https://vercel.com
2. Sign in (use GitHub account for easy integration)
3. Click "Add New..." → "Project"
4. Import your GitHub repository
5. Select `dealerdescriptionspro` repo

### 2. Configure Project Settings

**Framework Preset:** Next.js (should auto-detect)

**Root Directory:** `./` (default)

**Build Command:** `npm run build` (default)

**Output Directory:** `.next` (default)

**Install Command:** `npm install` (default)

### 3. Add Environment Variables

Click "Environment Variables" and add ALL of these:

```
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
NEXT_PUBLIC_CLERK_SIGN_IN_URL
NEXT_PUBLIC_CLERK_SIGN_UP_URL
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL

# Application
NEXT_PUBLIC_APP_URL

# OpenAI
OPENAI_API_KEY

# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Admin
ADMIN_ORG_ID
NEXT_PUBLIC_ADMIN_ORG_ID
```

**Important:**
- Copy values from your `.env.local` file
- Set `NEXT_PUBLIC_APP_URL` to your production domain (e.g., `https://ddp.synergymediaonline.com`)
- All Clerk redirect URLs should be set to `/`

### 4. Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Note your deployment URL: `https://your-project.vercel.app`

### 5. Configure Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed by Vercel
4. Wait for DNS propagation (~5-60 minutes)

---

## Post-Deployment Steps

### 1. Update Clerk Authorized Domains

In Clerk Dashboard:
1. Go to **Configure** → **Domains**
2. Under "Authorized domains", add your production domain:
   - `https://your-domain.com` (or `https://ddp.synergymediaonline.com`)
3. Save changes

**Note:** Redirect paths are configured via environment variables (already done in step 3), not the dashboard. The dashboard path configuration is deprecated.

### 2. Test Critical Paths

- [ ] Visit production URL
- [ ] Sign up with test account
- [ ] Complete onboarding (create dealership)
- [ ] Generate a description
- [ ] Update settings
- [ ] Test admin access (with SynergyMedia user)
- [ ] Test logout

### 3. Monitor Initial Deployment

- [ ] Check Vercel logs for errors
- [ ] Check browser console for errors
- [ ] Verify API calls succeeding
- [ ] Test on mobile device

### 4. Remove Debug Code

After confirming admin setup works:
1. Remove yellow banner from `/u/generate/page.tsx`
2. Commit and push: `git commit -am "Remove debug banner"`
3. Vercel will auto-deploy

---

## Vercel CLI (Alternative Method)

Install Vercel CLI:
```bash
npm install -g vercel
```

Deploy from command line:
```bash
cd "D:/_data/GDrive/06 CODE/AutoDescriptor"
vercel
```

Follow prompts to:
- Link to existing project or create new
- Configure settings
- Add environment variables
- Deploy

---

## Troubleshooting

### Build Fails on Vercel

**Check:**
- All dependencies in `package.json`
- No TypeScript errors: `npm run build` locally
- Environment variables set correctly
- Node version compatible (Vercel uses Node 18+ by default)

### "Module not found" Errors

**Solution:**
- Delete `node_modules` and `.next`
- Run `npm install` and `npm run build`
- Push to GitHub
- Redeploy on Vercel

### API Routes Return 500 Errors

**Check:**
- Environment variables set in Vercel
- Supabase connection working
- Clerk authentication configured
- Check Vercel function logs

### Clerk Authentication Fails

**Check:**
- Redirect URLs configured in Clerk Dashboard
- Domain added to allowed domains
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is public (starts with `pk_`)

### Database Errors

**Check:**
- Supabase RLS policies allow service role
- `SUPABASE_SERVICE_ROLE_KEY` is set (not anon key)
- Tables exist and schema is correct

---

## Maintenance

### Updating the App

```bash
# Make changes locally
# Test changes: npm run dev

# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub
git push

# Vercel automatically deploys from main branch
```

### Monitoring

**Vercel Dashboard:**
- View deployment logs
- Monitor function execution times
- Check error rates

**Supabase Dashboard:**
- Monitor database usage
- Check query performance
- View API logs

**Clerk Dashboard:**
- Monitor user signups
- Check authentication errors

---

## Rollback Plan

If deployment has critical issues:

1. **Vercel:** Go to Deployments → Previous deployment → "Promote to Production"
2. **GitHub:** Revert commit and push:
   ```bash
   git revert HEAD
   git push
   ```

---

## Cost Monitoring

**Vercel:**
- Free tier: 100GB bandwidth, 100 hours serverless execution
- Monitor usage in dashboard

**Supabase:**
- Free tier: 500MB database, 2GB bandwidth
- Monitor in dashboard

**OpenAI:**
- Pay per token usage
- Monitor in OpenAI dashboard
- Set usage limits to prevent overage

**Clerk:**
- Free tier: 10,000 MAUs
- Monitor in dashboard

---

## Security Checklist

- [ ] All API keys in environment variables (not in code)
- [ ] `.env.local` in `.gitignore` (should be)
- [ ] Supabase RLS policies enabled
- [ ] Admin routes protected by middleware
- [ ] HTTPS enabled (Vercel does this automatically)
- [ ] CORS configured correctly

---

## Next Steps After Deployment

1. Share URL with test users
2. Gather feedback
3. Monitor for errors
4. Plan next features (prompt editor, usage logs, etc.)
5. Consider adding:
   - Error tracking (Sentry)
   - Analytics (PostHog, Mixpanel)
   - Uptime monitoring (Uptime Robot)

---

## Quick Commands Reference

```bash
# Local development
npm run dev

# Build for production
npm run build

# Run production build locally
npm start

# Deploy to Vercel (with CLI)
vercel --prod

# Check logs
vercel logs <deployment-url>

# Git commands
git status
git add .
git commit -m "message"
git push
```

---

## Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Clerk Docs:** https://clerk.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **OpenAI Docs:** https://platform.openai.com/docs

---

## Checklist Summary

### Before Pushing to GitHub
- [ ] Test build locally
- [ ] Remove debug code
- [ ] Update environment variables
- [ ] Run database schema

### GitHub
- [ ] Create repository
- [ ] Push code
- [ ] Verify files uploaded

### Vercel
- [ ] Import repository
- [ ] Add environment variables
- [ ] Deploy
- [ ] Test production site

### Post-Deploy
- [ ] Update Clerk URLs
- [ ] Test all features
- [ ] Monitor for errors
- [ ] Remove debug banner

🚀 **Ready to deploy!**
