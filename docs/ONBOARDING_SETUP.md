# Onboarding System Setup Guide

## Overview

The new onboarding system allows users to:
1. Create a new dealership (creates Clerk org + dealer record)
2. Join an existing dealership from a dropdown

Admins are managed through a single "SynergyMedia" organization in Clerk.

## Setup Steps

### 1. Create SynergyMedia Admin Organization

1. Go to Clerk Dashboard: https://dashboard.clerk.com/
2. Navigate to **Organizations** in the left sidebar
3. Click **Create Organization**
4. Name: `SynergyMedia`
5. After creation, copy the Organization ID (starts with `org_`)
6. Add it to your `.env.local`:
   ```env
   ADMIN_ORG_ID=org_2abc...xyz
   ```
7. Restart your dev server

### 2. Add Admin Users to SynergyMedia

To make a user an admin:
1. Go to Clerk Dashboard → Organizations → SynergyMedia
2. Click **Members** tab
3. Click **Invite Member** or **Add Member**
4. Enter the user's email or user ID
5. Set role to `admin` or `basic_member` (doesn't matter, all SynergyMedia members are admins)
6. They now have access to `/a/*` routes

**Benefits:**
- No need for `ADMIN_USER_IDS` env var
- No server restart when adding admins
- Manage admins entirely in Clerk Dashboard

### 3. How Onboarding Works

**New User Signup Flow:**

1. User signs up via Clerk (email/password or Google OAuth)
2. Landing page (`/`) detects user has no org
3. Redirects to `/u/onboarding`
4. User sees onboarding page with:
   - Dropdown with "→ Create New Dealership" (default)
   - List of existing dealerships
5. **If Create New:**
   - User enters dealership name
   - System creates Clerk org + dealer record in database
   - User added as admin of their org
   - Redirects to `/u/generate`
6. **If Join Existing:**
   - User selects dealership from dropdown
   - System adds user to that Clerk org
   - Redirects to `/u/generate`

### 4. Multi-User Dealerships

Multiple users can belong to the same dealership:
- Each dealership = One Clerk Organization
- Multiple users join the same org
- All users in org share same dealer settings (branding, prompts, etc.)
- Usage logs track individual user actions

### 5. Updated Middleware Logic

**Old approach:**
```typescript
const adminIds = process.env.ADMIN_USER_IDS?.split(',') || []
if (!adminIds.includes(userId)) { ... }
```

**New approach:**
```typescript
const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
if (!orgId || orgId !== ADMIN_ORG_ID) { ... }
```

Much cleaner! Just check if user's current org matches SynergyMedia org ID.

### 6. API Endpoints

**New onboarding endpoints:**

- `GET /api/onboarding/dealers` - List existing dealers for dropdown
- `POST /api/onboarding/create` - Create new org + dealer record
  ```json
  { "dealershipName": "Smith Auto Group" }
  ```
- `POST /api/onboarding/join` - Join existing org
  ```json
  { "orgId": "org_abc123" }
  ```

### 7. Database Schema

No changes needed! The `dealers` table already uses `clerk_org_id`.

### 8. Environment Variables

Update your `.env.local`:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxx

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Admin Organization (SynergyMedia)
ADMIN_ORG_ID=org_2abc...xyz
```

**Remove:** `ADMIN_USER_IDS` (no longer needed)

## Testing the Flow

### Test New Dealership Creation

1. Sign up with a new email
2. Should redirect to `/u/onboarding`
3. Leave "Create New Dealership" selected
4. Enter: "Test Dealership"
5. Click "Create Dealership"
6. Should redirect to `/u/generate`
7. Check Clerk Dashboard → Organizations (should see "Test Dealership")
8. Check Supabase → dealers table (should have new record)

### Test Joining Existing Dealership

1. Create a dealer first (follow steps above)
2. Sign up with a different email
3. Should redirect to `/u/onboarding`
4. Select existing dealer from dropdown
5. Click "Join Dealership"
6. Should redirect to `/u/generate`
7. Check Clerk Dashboard → Organizations → [Dealer] → Members (both users listed)

### Test Admin Access

1. Go to Clerk Dashboard → Organizations → SynergyMedia
2. Invite your test user or add them as a member
3. Log in as that user
4. Navigate to `/a/dealers`
5. Should see admin panel (not redirected)

## Troubleshooting

### "Organization ID is required" error
- Make sure `ADMIN_ORG_ID` is set in `.env.local`
- Restart dev server after adding env var

### Can't access admin panel
- Verify you're a member of SynergyMedia org in Clerk
- Check browser console for errors
- Make sure `ADMIN_ORG_ID` matches your SynergyMedia org ID exactly

### Onboarding page not showing
- Check that user is logged in but has no org memberships
- Verify `/u/onboarding` is in public routes in middleware

### Dealers not showing in dropdown
- Check Supabase → dealers table has records with `dealership_name` filled in
- Verify API endpoint is returning data (check Network tab)

## Next Steps

After onboarding is working:

1. **Add language selector to settings page** - Let dealers choose description language
2. **Build prompt editor** (`/a/prompts`) - Let admins edit the AI prompt
3. **Add user management to settings** - Show org members, invite/remove users
4. **Usage logs page** (`/a/logs`) - Track all generations

## Security Notes

- Only authenticated users can access onboarding
- Creating an org requires authentication
- Joining an org requires the org to exist in the database
- Admins must be in SynergyMedia org (can't fake the org ID)
- All dealer operations use Supabase RLS policies
