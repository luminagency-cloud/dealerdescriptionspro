# DealerDescriptionsPro - Setup Guide

Complete installation and configuration guide for DealerDescriptionsPro.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Clerk Authentication Setup](#clerk-authentication-setup)
4. [Supabase Database Setup](#supabase-database-setup)
5. [OpenAI API Setup](#openai-api-setup)
6. [Environment Variables](#environment-variables)
7. [Database Schema](#database-schema)
8. [Admin Organization Setup](#admin-organization-setup)
9. [Local Development](#local-development)
10. [Deployment](#deployment)
11. [Custom Domain Setup](#custom-domain-setup)

---

## Prerequisites

- **Node.js** 18+ and npm
- **Git** for version control
- Accounts on:
  - [Clerk](https://clerk.com) - Authentication
  - [Supabase](https://supabase.com) - Database
  - [OpenAI](https://platform.openai.com) - AI API
  - [Vercel](https://vercel.com) - Hosting (optional)

---

## Initial Setup

### 1. Clone the Repository

```bash
git clone https://github.com/luminagency-cloud/dealerdescriptionspro.git
cd dealerdescriptionspro
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Copy Environment Variables

```bash
cp .env.example .env.local
```

---

## Clerk Authentication Setup

### 1. Create Clerk Application

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Click "Add application"
3. Name it "DealerDescriptionsPro"
4. Enable **Email** authentication
5. Enable **Organizations** feature

### 2. Configure Organization Settings

1. In Clerk Dashboard → **Organizations**
2. Enable "Organizations" if not already enabled
3. Set **Organization membership** to allow users to be in multiple orgs
4. Note: We'll create the SynergyMedia admin org later

### 3. Get API Keys

1. Go to **API Keys** in Clerk Dashboard
2. Copy your keys:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (starts with `pk_test_`)
   - `CLERK_SECRET_KEY` (starts with `sk_test_`)
3. Add them to `.env.local`

### 4. Configure Redirects

**IMPORTANT:** Clerk now requires redirect configuration via environment variables instead of the dashboard (dashboard configuration is deprecated).

Add these to your `.env.local`:

```env
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

These ensure users stay within your app and don't see Clerk's hosted pages.

### 5. Add Authorized Domains (for production)

1. Go to **Configure** → **Domains** in Clerk Dashboard
2. Add your domains:
   - Development: `http://localhost:3000`
   - Production: Your Vercel URL or custom domain

---

## Supabase Database Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New project"
3. Name it "DealerDescriptionsPro"
4. Choose a region close to your users
5. Set a strong database password (save it!)
6. Wait for project to be created (~2 minutes)

### 2. Get API Keys

1. In project dashboard → **Settings** → **API**
2. Copy these values:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY`
3. Add them to `.env.local`

### 3. Enable Row Level Security (RLS)

RLS will be enabled when you run the database schema in the next step.

---

## OpenAI API Setup

### 1. Get API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Click "Create new secret key"
3. Name it "DealerDescriptionsPro"
4. Copy the key (starts with `sk-proj-`)
5. Add to `.env.local` as `OPENAI_API_KEY`

### 2. Add Credits

Ensure your OpenAI account has credits. You can add a payment method in **Settings** → **Billing**.

**Estimated costs:**
- ~$0.002-0.005 per vehicle description (using GPT-4)
- 1000 descriptions = ~$2-5

---

## Environment Variables

Your `.env.local` should now look like this:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# Clerk Redirects (use env vars, not dashboard - dashboard is deprecated)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Application URL (used for email redirects and invitations)
NEXT_PUBLIC_APP_URL=https://your-domain.com

# OpenAI API
OPENAI_API_KEY=sk-proj-xxxxx

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Admin Organization ID (will be set after creating SynergyMedia org)
ADMIN_ORG_ID=org_xxxxx
NEXT_PUBLIC_ADMIN_ORG_ID=org_xxxxx
```

**Note:** For local development, set `NEXT_PUBLIC_APP_URL=http://localhost:3000`

---

## Database Schema

### Run the Schema SQL

1. In Supabase Dashboard → **SQL Editor**
2. Click "New query"
3. Copy the contents of `SAFE_DATABASE_SCHEMA.sql` from the project
4. Paste and click "Run"
5. Verify tables were created: **Table Editor** should show:
   - `dealers`
   - `prompts`
   - `usage_logs`
   - `waitlist`

### Schema Overview

**dealers table:**
- `id` - UUID primary key
- `clerk_org_id` - Clerk organization ID (unique)
- `name` - Dealer contact name
- `dealership_name` - Business name
- `language` - Description language (en, es, fr, de)
- `closing_paragraph` - Custom closing text
- `description_length` - Target word count (default: 750)
- `status` - active, suspended, or inactive
- `created_at` - Timestamp
- `updated_at` - Timestamp

**prompts table:**
- `id` - UUID primary key
- `name` - Prompt name (e.g., "Master Prompt")
- `content` - The system prompt template with placeholders
- `is_active` - Boolean (only one active prompt at a time)
- `created_at` - Timestamp
- `updated_at` - Timestamp
- **Placeholders:** `{{CLOSING_PARAGRAPH}}`, `{{DESCRIPTION_LENGTH}}`

**usage_logs table:**
- `id` - UUID primary key
- `clerk_user_id` - User who generated the description
- `clerk_org_id` - Organization context
- `dealer_id` - Foreign key to dealers table (nullable)
- `input_data` - Vehicle details (truncated)
- `output_text` - Generated description
- `output_length` - Word count of description
- `tokens_used` - OpenAI tokens consumed
- `created_at` - Timestamp

**waitlist table:**
- `id` - UUID primary key
- `first_name` - First name of signup
- `email` - Email address (unique)
- `status` - pending, contacted, or converted
- `created_at` - Timestamp

**Key Relationships:**
- Each dealer is linked to a Clerk organization via `clerk_org_id`
- Usage logs track which dealer generated each description
- Prompts are managed by admins and used globally for all generations
- Waitlist allows public signups without authentication for lead collection

---

## Admin Organization Setup

### 1. Create SynergyMedia Organization

1. Start dev server: `npm run dev`
2. Sign up with your admin email
3. You'll be redirected to onboarding
4. Create a new organization named "SynergyMedia"

**OR use Clerk Dashboard:**

1. Go to **Organizations** in Clerk Dashboard
2. Click "Create organization"
3. Name: "SynergyMedia"
4. Slug: "synergy"
5. Copy the Organization ID (starts with `org_`)

### 2. Add Admin Org ID to Environment

1. Copy the SynergyMedia organization ID
2. Add to `.env.local`:
   ```env
   ADMIN_ORG_ID=org_36cLZU4HAGd4kUckUKLTh41ADbX
   NEXT_PUBLIC_ADMIN_ORG_ID=org_36cLZU4HAGd4kUckUKLTh41ADbX
   ```
3. Restart dev server

### 3. Add Admin Users

In Clerk Dashboard:
1. Go to **Organizations** → **SynergyMedia**
2. Click "Members" tab
3. Click "Invite member"
4. Enter email address
5. Set role to "Admin"

All members of SynergyMedia automatically have admin access to the app.

---

## Local Development

### 1. Start Development Server

```bash
npm run dev
```

Server will start at `http://localhost:3000`

### 2. Test Authentication

1. Navigate to `http://localhost:3000`
2. Click "Get Started" or "Sign In"
3. Sign up with a test email
4. Complete onboarding by creating a test dealership

### 3. Test Admin Access

1. Sign in with an account that's in SynergyMedia org
2. You should be redirected to `/a/dealers` (admin dashboard)
3. Regular users go to `/u/generate` (user dashboard)

**Admin Routes:**
- `/a/dealers` - View all dealerships and usage stats
- `/a/settings` - Manage system prompt and global settings
- `/a/logs` - View usage logs and audit trail

**Important:** Admin access is granted to any user who is a member of the SynergyMedia organization, regardless of which org is currently active.

### 4. Test Description Generation

1. As a dealer user, go to `/u/generate`
2. Fill in vehicle details
3. Click "Generate Description"
4. Verify description is generated and saved

---

## Deployment

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) for detailed deployment steps.

### Quick Vercel Deployment

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables from `.env.local`
4. Deploy
5. Update Clerk authorized domains with Vercel URL

### Environment Variables for Production

Make sure to add these in Vercel:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`
- `NEXT_PUBLIC_APP_URL` (your production URL)
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_ORG_ID`
- `NEXT_PUBLIC_ADMIN_ORG_ID`

---

## Custom Domain Setup

### Option 1: Vercel Custom Domain

1. In Vercel Dashboard → **Domains**
2. Click "Add Domain"
3. Enter: `ddp.synergymediaonline.com`
4. Vercel will show CNAME configuration

### Option 2: DNS Configuration

In your DNS provider (GoDaddy, Cloudflare, etc.):

**CNAME Record:**
- Type: `CNAME`
- Name: `ddp`
- Value: `cname.vercel-dns.com` (or the value Vercel provides)
- TTL: `3600` (or Auto)

### Update Clerk for Custom Domain

1. Go to Clerk Dashboard → **Configure** → **Domains**
2. Under "Authorized domains", add your custom domain: `https://ddp.synergymediaonline.com`
3. Save changes
4. Update your `NEXT_PUBLIC_APP_URL` environment variable in Vercel to match your custom domain

DNS propagation can take 5-30 minutes (up to 48 hours).

---

## Troubleshooting

### Clerk "Unauthorized" Errors

- Verify API keys are correct in `.env.local`
- Restart dev server after changing env vars
- Check Clerk Dashboard → **Domains** includes your URL

### Supabase Connection Issues

- Verify Supabase project is not paused (free tier pauses after inactivity)
- Check API keys are correct
- Verify RLS policies are enabled

### OpenAI API Errors

- Check API key is valid
- Verify account has credits
- Check rate limits (free tier: 3 requests/min)

### Admin Access Not Working

- Verify `ADMIN_ORG_ID` matches your SynergyMedia org ID
- Make sure user is a member of SynergyMedia org in Clerk
- Restart dev server after updating env vars
- Check `NEXT_PUBLIC_ADMIN_ORG_ID` is set (for client-side redirect)

### Build Errors on Vercel

- Check all environment variables are set in Vercel
- Verify no syntax errors in code
- Check Vercel build logs for specific error messages

---

## Next Steps

- Review [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) before deploying
- See [TEST_PLAN.md](./TEST_PLAN.md) for comprehensive testing
- Read [ONBOARDING_SETUP.md](./ONBOARDING_SETUP.md) for onboarding flow details

---

## Support

For issues or questions:
- Check troubleshooting section above
- Review documentation in `/docs` folder
- Check GitHub issues
