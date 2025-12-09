# DDP Implementation Plan

## ✅ COMPLETED IN RESTRUCTURE SESSION (Dec 9, 2024)

### Architecture Improvements
- ✅ Route restructuring: `/u/*` for users, `/a/*` for admin
- ✅ Future-proofed path checking with trailing slashes (`/a/` and `/u/`)
- ✅ Unified navigation component (`UserNav.tsx`) with logout
- ✅ Dealership branding system (name + logo in 3:1 format)
- ✅ Enhanced middleware with admin route protection
- ✅ Updated database schema with branding fields

### New Routes Created
- ✅ `/u/generate` - User generate page (renamed from `/generator`)
- ✅ `/u/settings` - User settings with dealership branding
- ✅ `/a/dealers` - Admin dealer management
- ✅ `/a/settings` - Admin settings placeholder
- ✅ `/` - Landing page with auto-redirect for authenticated users

### New API Endpoints
- ✅ `/api/dealer/info` - Get dealership branding for navigation
- ✅ `/api/dealer/settings` - Get/update dealer settings & branding
- ✅ `/api/admin/dealers` - List dealers with generation counts

### Database Updates
- ✅ Added `dealership_name` field to dealers table
- ✅ Added `logo_url` field to dealers table
- ✅ Updated schema to use `clerk_org_id` instead of `clerk_user_id`
- ✅ Schema now supports prompts table for AI system prompts

---

## Current State Analysis

### What We Have ✅
- Next.js 14 app with TypeScript + Tailwind
- Clerk authentication (email/password + Google OAuth) using Organizations
- Supabase database client setup
- **NEW:** Organized route structure (`/u/*` for users, `/a/*` for admin)
- **NEW:** Dealership branding system (logo & name)
- Page structure:
  - Landing page (with auto-redirect)
  - `/u/generate` - Generator page (two-field system)
  - `/u/settings` - Dealership settings & branding
  - `/a/dealers` - Admin dealer management
  - `/a/settings` - Admin settings
- API routes:
  - `/api/chat` - OpenAI integration
  - `/api/dealer/info` - Dealer branding
  - `/api/dealer/settings` - Dealer settings management
  - `/api/admin/dealers` - Admin dealer management
- **NEW:** Updated database schema in `ACTUAL_DATABASE_SCHEMA.sql`

### What Needs to Change ❌

#### 1. **Authentication System** - ✅ DECISION MADE: Keep Clerk with Organizations
**Current:** Clerk with Organizations (multi-tenant ready)
**Status:** ✅ Working - Using `clerk_org_id` for dealerships

**Implementation:**
- ✅ Clerk Organizations = Dealerships
- ✅ Each org can have multiple users (Clerk handles this)
- ✅ Database uses `clerk_org_id` to link dealers to organizations
- ✅ Middleware protects `/a/*` routes with admin user ID checks
- ⏳ Still need: Admin impersonation feature

**Next Steps:**
- Implement admin impersonation using Clerk's impersonation API
- Or use session-based approach to "view as" a specific org

---

#### 2. **Database Schema** - ✅ DOCUMENTED, ⏳ NEEDS SUPABASE IMPLEMENTATION

**Current:** Schema fully documented in `ACTUAL_DATABASE_SCHEMA.sql`
**Status:** ⏳ Ready to run in Supabase SQL Editor
**Required:** Execute SQL to create tables

**New Schema (replaces current):**

```sql
-- Dealers table (one per dealership)
CREATE TABLE dealers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealership_name TEXT NOT NULL,
  closing_paragraph TEXT NOT NULL DEFAULT 'This vehicle is available at [Dealership Name], where we''re committed to providing quality pre-owned vehicles and straightforward pricing. Contact us today to schedule a test drive or learn more about our current inventory.',
  description_length INTEGER NOT NULL DEFAULT 650,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users table (up to 3 per dealer, unlimited for admin)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id UUID REFERENCES dealers(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('dealer', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prompts table (admin-managed)
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Usage logs table
CREATE TABLE usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dealer_id UUID NOT NULL REFERENCES dealers(id) ON DELETE CASCADE,
  input_data TEXT,
  output_text TEXT,
  output_length INTEGER,
  tokens_used INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_dealer_id ON users(dealer_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_usage_logs_dealer_id ON usage_logs(dealer_id);
CREATE INDEX idx_usage_logs_created_at ON usage_logs(created_at DESC);
CREATE INDEX idx_prompts_active ON prompts(is_active) WHERE is_active = true;
```

---

#### 3. **Generator Page** - ✅ COMPLETED

**Current:** `/u/generate` with two-field system
**Status:** ✅ Working - Matches architecture requirements

**Implemented:**
- ✅ Field 1: "Vehicle Details" (large textarea)
- ✅ Field 2: "Special Notes" (textarea)
- ✅ Output: Styled card with copy button
- ✅ Buttons: "Generate Description" + "Start Over"
- ✅ Integrates with `/api/chat` for OpenAI generation
- ✅ Uses UserNav component for consistent branding

**Note:** Settings toggles removed - dealer settings are now in `/u/settings`

---

#### 4. **Settings Page** - ✅ PARTIALLY COMPLETED, ⏳ NEEDS USER MANAGEMENT

**Current:** `/u/settings` with dealership settings
**Status:** ✅ Dealer settings working, ⏳ User management not yet implemented

**Implemented:**
- ✅ Dealership Name (text input)
- ✅ Logo URL (with live preview in 3:1 format)
- ✅ Description Length (number input)
- ✅ Closing Paragraph (textarea)
- ✅ Save functionality via `/api/dealer/settings`

**Still Needed:**
```
⏳ Your Account (personal)
├── Email display
├── Change Password
└── User Management (Clerk Organizations)
    ├── View other org members
    ├── Invite User button
    └── Remove User (for each member)
```

**Next Step:** Add user management section using Clerk Organizations API

---

#### 5. **Admin Panel** - ✅ PARTIALLY COMPLETED, ⏳ NEEDS FEATURES

**Current:** `/a/dealers` with basic dealer list, `/a/settings` placeholder
**Status:** ✅ Basic structure working, ⏳ Missing key features

**Implemented:**
- ✅ `/a/dealers` route with dealer list
- ✅ Stats dashboard (total dealers, active, generations)
- ✅ Table showing: Dealership Name, Org ID, Description Length, Status, Created
- ✅ Generation counts per dealer
- ✅ Protected with middleware (requires `ADMIN_USER_IDS`)
- ✅ `/api/admin/dealers` endpoint

**Still Needed:**

⏳ **Prompt Editor** (New page `/a/prompts`)
  - Textarea with master prompt from `prompts` table
  - Save button to update active prompt
  - Preview of placeholders: `{{CLOSING_PARAGRAPH}}`, `{{DESCRIPTION_LENGTH}}`

⏳ **Enhanced Dealer Management**
  - [Edit] button - Modal with dealer settings
  - [Login As] button - Impersonation feature
  - [+ Add New Dealer] - Create org in Clerk + dealer in DB

⏳ **Usage Logs Tab** (New page `/a/logs`)
  - Table: Dealer, User, Timestamp, Tokens, Input Preview
  - Filters: Date range, dealer dropdown
  - Pagination

⏳ **Impersonation Mode**
  - Banner component: "Viewing as: [Dealership Name] [Exit]"
  - Session-based org switching
  - All actions attributed to impersonated org

**Next Priority:** Implement prompt editor at `/a/prompts`

---

#### 6. **Dashboard/Old Routes** - ✅ DECISION MADE: Redirect to Generator

**Current:** Old routes exist but aren't used
**Status:** ✅ Landing page redirects to `/u/generate`

**Implemented:**
- ✅ Landing page (`/`) redirects authenticated users to `/u/generate`
- ✅ No dashboard - users go straight to generator

**Old Routes to Clean Up:**
- ⏳ `/generator` (old, replaced by `/u/generate`)
- ⏳ `/settings` (old, replaced by `/u/settings`)
- ⏳ `/dashboard` (if exists, can be removed)
- ⏳ `/admin` (old, replaced by `/a/*` routes)

**Next Step:** Delete old route directories to avoid confusion

---

#### 7. **API Routes** - MAJOR CHANGES

**Current API Routes to Update:**

**`/api/chat`** (OpenAI)
- Add prompt assembly logic
- Fetch active master prompt from `prompts` table
- Replace `{{CLOSING_PARAGRAPH}}` with dealer's closing paragraph
- Replace `{{DESCRIPTION_LENGTH}}` with dealer's length preference
- Combine with user inputs (Field 1 + Field 2)

**`/api/save`**
- Change from `generations` table to `usage_logs` table
- Store: user_id, dealer_id, input_data, output_text, tokens_used

**`/api/settings`**
- GET: Return dealer settings + user info
- POST: Update dealer settings (if permitted) or user settings

**New API Routes Needed:**

**`/api/auth/login`**
- POST: Email + password
- Return session token
- Check user exists, verify password

**`/api/auth/register`**
- POST: Email + password + dealer_id (admin creates)
- Create new user (check dealer has < 3 users)

**`/api/auth/session`**
- GET: Return current user + dealer info
- Check for impersonation session

**`/api/admin/prompts`**
- GET: Fetch active prompt
- POST: Update prompt, set as active

**`/api/admin/impersonate`**
- POST: Start impersonation (set session dealer_id)
- DELETE: End impersonation (clear session)

**`/api/admin/users`**
- GET: List users for a dealer
- POST: Add user to dealer (if < 3)
- DELETE: Remove user from dealer

---

## Implementation Phases

### Phase 1: Foundation (Database + Auth)
**Goal:** Set up multi-tenant auth and database

**Tasks:**
1. Create Supabase tables (dealers, users, prompts, usage_logs)
2. Seed default admin user
3. Seed default master prompt
4. Remove Clerk dependency
5. Build Supabase Auth integration
6. Create login page (replace Clerk modals)
7. Create session management middleware
8. Test: Admin can log in

**Estimated Time:** 4-6 hours

---

### Phase 2: Generator Page
**Goal:** Build the core two-field generator with proper output

**Tasks:**
1. Redesign `/prompts` page UI
   - Two textareas (Vehicle Details + Special Notes)
   - Start Over button
   - Output card with Copy button
2. Update `/api/chat` route
   - Fetch active prompt from DB
   - Fetch dealer closing paragraph + length
   - Replace placeholders
   - Combine with user inputs
   - Call OpenAI
3. Update `/api/save` to use usage_logs table
4. Test: Generate description, see styled output, copy works

**Estimated Time:** 3-4 hours

---

### Phase 3: Settings Page
**Goal:** Two-section settings (dealer + user)

**Tasks:**
1. Redesign `/settings` page
   - Dealer Settings section (name, length, closing paragraph)
   - User Account section (email, password)
   - User Management section (if dealer role)
2. Create `/api/settings/dealer` route (GET/PUT)
3. Create `/api/settings/user` route (GET/PUT)
4. Create `/api/admin/users` route (dealer user management)
5. Add validation: max 3 users per dealer
6. Test: Update dealer settings, add/remove users

**Estimated Time:** 3-4 hours

---

### Phase 4: Admin Panel - Dealers
**Goal:** Admin can create and manage dealers

**Tasks:**
1. Build "Dealer Management" tab in `/admin`
   - Table listing all dealers
   - Add New Dealer form
   - Edit dealer modal
   - Disable dealer action
2. Update `/api/admin/dealers` route
   - GET: List all dealers with user counts
   - POST: Create dealer + first user with defaults
   - PUT: Update dealer settings
   - DELETE: Disable dealer (soft delete)
3. Test: Create dealer, edit, disable

**Estimated Time:** 2-3 hours

---

### Phase 5: Admin Panel - Prompts
**Goal:** Admin can edit master prompt

**Tasks:**
1. Build "Prompt Editor" tab in `/admin`
   - Textarea for prompt content
   - Info about placeholders
   - Save button
2. Create `/api/admin/prompts` route
   - GET: Fetch active prompt
   - POST: Create new version, set as active
3. Test: Edit prompt, generate description uses new prompt

**Estimated Time:** 1-2 hours

---

### Phase 6: Admin Panel - Impersonation
**Goal:** Admin can "login as" dealer

**Tasks:**
1. Add "Login As" button to dealer list
2. Create `/api/admin/impersonate` route
   - POST: Set impersonation session variable
   - DELETE: Clear impersonation
3. Add impersonation banner component
   - Shows at top of all pages when impersonating
   - "Viewing as: [Dealer Name] [Exit]" button
4. Update session middleware to check impersonation
5. Test: Login as dealer, generate, exit impersonation

**Estimated Time:** 2-3 hours

---

### Phase 7: Admin Panel - Usage Logs
**Goal:** View all generation history

**Tasks:**
1. Build "Usage Logs" tab in `/admin`
   - Table with filters (dealer, date range)
   - Pagination
2. Update `/api/admin/logs` route
   - Support filtering and pagination
3. Test: Generate descriptions, view in logs

**Estimated Time:** 2-3 hours

---

### Phase 8: Polish & Testing
**Goal:** Bug fixes, UX improvements, testing

**Tasks:**
1. Remove/redirect dashboard page
2. Update navigation (remove unused links)
3. Add loading states to all forms
4. Add error handling to all API routes
5. Test full user flows:
   - Admin creates dealer → Dealer logs in → Generates description
   - Admin edits prompt → Dealer sees new style
   - Admin impersonates dealer
6. Update README with new architecture

**Estimated Time:** 2-3 hours

---

## Total Estimated Time: 20-28 hours

---

## Breaking Changes from Current Code

### Files to Delete
- `middleware.ts` (Clerk-specific)
- `app/dashboard/page.tsx` (not needed per architecture)
- Current `DATABASE_SCHEMA.md` (will be replaced)

### Files to Heavily Modify
- `app/layout.tsx` - Remove ClerkProvider, add custom auth
- `app/page.tsx` - Change from marketing page to login page (or keep marketing, add /login route)
- `app/prompts/page.tsx` - Complete redesign (generator)
- `app/settings/page.tsx` - Complete redesign (two sections)
- `app/admin/page.tsx` - Complete rebuild (tabs, real data)
- All `/api/*` routes - Change to work with new schema

### Environment Variables to Change
```
# Remove Clerk
- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- CLERK_SECRET_KEY

# Keep
✓ OPENAI_API_KEY
✓ NEXT_PUBLIC_SUPABASE_URL
✓ NEXT_PUBLIC_SUPABASE_ANON_KEY
✓ SUPABASE_SERVICE_ROLE_KEY

# Add
+ JWT_SECRET (for session tokens)
+ ADMIN_USER_IDS (optional, for initial admin)
```

---

## Risks & Decisions Needed

### Decision 1: Auth Strategy
**Question:** Keep Clerk or switch to Supabase Auth?

**Option A: Keep Clerk**
- Pros: OAuth ready, security handled, less auth code to write
- Cons: Multi-tenancy is hacky, impersonation harder, costs more at scale

**Option B: Switch to Supabase Auth**
- Pros: Full control, perfect for multi-tenancy, integrated with DB
- Cons: Lose OAuth, need to build login UI, more code to maintain

**Recommendation:** **Switch to Supabase Auth** for cleaner multi-tenancy

---

### Decision 2: Landing Page
**Question:** What happens at `/` when logged out?

**Option A:** Keep marketing page, add `/login` route
**Option B:** Make `/` the login page

**Recommendation:** Option A (keep marketing for potential public visitors)

---

### Decision 3: Dashboard
**Question:** Keep dashboard or go straight to generator?

**Option A:** Keep dashboard with stats
**Option B:** Redirect to generator on login

**Recommendation:** Option B (simpler, matches architecture doc)

---

## Migration Strategy (If Switching from Clerk)

**Step 1:** Build new auth system alongside Clerk
**Step 2:** Test with admin user only
**Step 3:** Remove Clerk dependencies
**Step 4:** Update all pages to use new auth

**Data Migration:** None needed (no existing users)

---

## Questions for You Before We Start

1. **Auth decision:** Switch to Supabase Auth (recommended) or keep Clerk?

2. **Landing page:** Keep marketing page or make `/` the login page?

3. **Dashboard:** Keep with stats or redirect to generator on login?

4. **Phase order:** Should we do this in order (1-8) or prioritize certain features?

5. **Testing:** Do you want to test each phase before moving to the next, or review the full build at the end?

---

## 📋 UPDATED: What to Work on Next

Based on the restructure session, here's the recommended priority order:

### Immediate Next Steps (High Priority)

1. **🗄️ Run Database Migration in Supabase**
   - Execute `ACTUAL_DATABASE_SCHEMA.sql` in Supabase SQL Editor
   - Creates: `prompts`, `dealers` (with new fields), `usage_logs` tables
   - **Time:** 15 minutes
   - **Blocker:** Nothing can be fully tested until this is done

2. **🧹 Clean Up Old Routes**
   - Delete `/app/generator/`, `/app/settings/`, `/app/dashboard/`, `/app/admin/`
   - Prevents confusion between old and new structure
   - **Time:** 5 minutes

3. **✏️ Build Prompt Editor** (`/a/prompts`)
   - Allow admin to edit master AI prompt
   - Save to `prompts` table, mark as active
   - **Time:** 1-2 hours
   - **Why Priority:** Core functionality for managing AI output style

4. **👥 Add User Management to Settings** (`/u/settings`)
   - Show org members using Clerk Organizations API
   - Invite/remove members
   - **Time:** 2-3 hours

### Medium Priority

5. **📊 Build Usage Logs Page** (`/a/logs`)
   - View all generations with filtering
   - **Time:** 2-3 hours

6. **🔀 Implement Admin Impersonation**
   - "Login As" feature for admins
   - Impersonation banner component
   - **Time:** 2-3 hours

7. **➕ Add "Create Dealer" to Admin Panel**
   - Form to create new Clerk org + dealer record
   - **Time:** 2 hours

### Low Priority / Polish

8. **🎨 UI/UX Improvements**
   - Loading states
   - Error handling
   - Toast notifications
   - **Time:** 3-4 hours

9. **📝 Documentation Updates**
   - Update README with new structure
   - Add setup guide for Clerk Organizations
   - **Time:** 1 hour

---

## Quick Start for Next Session

To continue development:

```bash
# 1. Start dev server
npm run dev

# 2. First time? Run database migration
# Go to Supabase SQL Editor and run ACTUAL_DATABASE_SCHEMA.sql

# 3. Start with high-priority item #3 (Prompt Editor)
# Create: app/a/prompts/page.tsx
```

**Current State:**
- ✅ Routes restructured and working
- ✅ Dealership branding implemented
- ⏳ Database schema ready but not deployed
- ⏳ Admin features partially complete
- ⏳ User management not implemented

**Estimated Time to MVP:** 10-15 hours remaining
