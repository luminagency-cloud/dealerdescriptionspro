# AutoDescriptor Test Plan

This document outlines all manual testing that should be performed before deploying to production.

## Test Environment Setup

### Prerequisites
- Local dev server running (`npm run dev`)
- Clerk account with test users
- Supabase database with tables created
- Environment variables configured in `.env.local`

### Test Data
- Create at least 2 test dealerships
- Create 1 admin user in SynergyMedia org
- Create 2 regular users in different orgs

---

## 1. Authentication & Authorization Tests

### 1.1 User Signup Flow
- [ ] **Test:** Sign up with new email
  - **Expected:** User created, redirected to `/u/onboarding`
  - **Edge Cases:**
    - Invalid email format
    - Existing email (should show error)
    - OAuth signup (Google)

### 1.2 Onboarding Flow - Create New Dealership
- [ ] **Test:** Select "Create New Dealership" and enter name
  - **Expected:**
    - Clerk org created
    - Dealer record created in DB
    - User added to org as admin
    - Redirected to `/u/generate`
  - **Edge Cases:**
    - Empty dealership name (should show validation error)
    - Very long dealership name
    - Special characters in name

### 1.3 Onboarding Flow - Join Existing Dealership
- [ ] **Test:** Select existing dealer from dropdown
  - **Expected:**
    - User added to existing Clerk org
    - Redirected to `/u/generate`
  - **Edge Cases:**
    - No dealers exist (dropdown should only show "Create New")
    - User already member of org (should handle gracefully)

### 1.4 Login Flow
- [ ] **Test:** Sign in with existing credentials
  - **Expected:**
    - If user has org → redirect to `/u/generate`
    - If no org → redirect to `/u/onboarding`
  - **Edge Cases:**
    - Wrong password
    - Non-existent email
    - Account locked

### 1.5 Admin Access
- [ ] **Test:** User in SynergyMedia org accesses `/a/dealers`
  - **Expected:** Admin panel loads successfully
- [ ] **Test:** Regular user tries to access `/a/dealers`
  - **Expected:** Redirected to `/u/generate`
- [ ] **Test:** Non-authenticated user tries to access `/a/dealers`
  - **Expected:** Redirected to landing page

### 1.6 Logout
- [ ] **Test:** Click UserButton → Sign Out
  - **Expected:** Redirected to landing page, session cleared

---

## 2. Navigation Tests

### 2.1 UserNav Component Display
- [ ] **Test:** On user routes (`/u/*`), verify navigation shows:
  - Left: "AutoDescriptor" link
  - Center: "Generate" and "Settings" links
  - Right: Dealer logo/name + UserButton
- [ ] **Test:** On admin routes (`/a/*`), verify navigation shows:
  - Left: "Admin Panel" link
  - Center: "Dealers" and "Admin Settings" links
  - Right: Only UserButton (no dealer branding)

### 2.2 Dealer Logo/Name Display
- [ ] **Test:** Dealer with logo uploaded in Clerk
  - **Expected:** Logo displays in upper right of nav (height: 40px)
- [ ] **Test:** Dealer without logo
  - **Expected:** Dealership name displays as text
- [ ] **Test:** Logo fails to load (404 error)
  - **Expected:** Falls back to dealership name text
- [ ] **Test:** No dealership name set
  - **Expected:** Falls back to "AutoDescriptor"

### 2.3 Active Link Highlighting
- [ ] **Test:** Navigate to each page
  - **Expected:** Current page link is blue, others are gray
  - Pages to test: `/u/generate`, `/u/settings`, `/a/dealers`, `/a/settings`

---

## 3. Settings Page Tests

### 3.1 Load Settings
- [ ] **Test:** Visit `/u/settings` as new user
  - **Expected:** Form loads with default values
- [ ] **Test:** Visit `/u/settings` as existing user
  - **Expected:** Form loads with saved values from database

### 3.2 Update Dealership Name
- [ ] **Test:** Change name and save
  - **Expected:**
    - Success message shown
    - Name updates in navigation immediately (or after refresh)
    - Name saved to database
  - **Edge Cases:**
    - Empty name
    - Very long name (200+ characters)

### 3.3 Logo Management Info Box
- [ ] **Test:** Verify info box displays with Clerk Dashboard link
  - **Expected:** Blue info box with instructions, link opens in new tab
- [ ] **Test:** Upload logo in Clerk Dashboard
  - **Expected:** Logo appears in AutoDescriptor navigation (may need refresh)

### 3.4 Language Selection
- [ ] **Test:** Change language dropdown
  - **Expected:** Dropdown shows English, Spanish, French, German
- [ ] **Test:** Save with different language
  - **Expected:** Language saved to database
  - **Note:** Language functionality will be tested when AI prompt uses it

### 3.5 Description Length
- [ ] **Test:** Change length to various values
  - **Expected:** Accepts numbers 100-2000
  - **Edge Cases:**
    - Below 100 (should have min validation)
    - Above 2000 (should have max validation)
    - Non-numeric input

### 3.6 Closing Paragraph
- [ ] **Test:** Enter multi-line text
  - **Expected:** Textarea expands, saves full text
  - **Edge Cases:**
    - Very long text (1000+ characters)
    - Special characters, quotes
    - Empty (should this be allowed?)

### 3.7 Save Settings
- [ ] **Test:** Click "Save Settings"
  - **Expected:**
    - Button shows "Saving..."
    - Success alert appears
    - Values persist after page refresh
- [ ] **Test:** Save with network error (disconnect internet)
  - **Expected:** Error alert shown, values not saved

---

## 4. Generate Page Tests

### 4.1 Page Load
- [ ] **Test:** Visit `/u/generate` as authenticated user
  - **Expected:** Page loads with two textareas and buttons
- [ ] **Test:** Debug banner (Clerk User ID)
  - **Expected:** Yellow banner shows user ID for admin setup
  - **Note:** Should be removed in production

### 4.2 Vehicle Details Input
- [ ] **Test:** Paste vehicle details from DMS
  - **Expected:** Text appears in textarea, no formatting issues
  - **Edge Cases:**
    - Very long text (5000+ characters)
    - Special characters
    - Empty input

### 4.3 Special Notes Input (Optional)
- [ ] **Test:** Add optional notes
  - **Expected:** Text saves to form state
- [ ] **Test:** Leave empty
  - **Expected:** Should still allow generation

### 4.4 Generate Description
- [ ] **Test:** Click "Generate Description" with valid input
  - **Expected:**
    - Button shows "Generating..."
    - Loading spinner appears in output card
    - Description appears after ~5-10 seconds
    - Copy button becomes available
  - **Edge Cases:**
    - Empty vehicle details (button should be disabled)
    - API timeout
    - OpenAI API error (rate limit, etc.)

### 4.5 Copy to Clipboard
- [ ] **Test:** Click "Copy" button
  - **Expected:**
    - Description copied to clipboard
    - Alert shows "Description copied to clipboard!"
  - **Edge Cases:**
    - Clipboard permission denied

### 4.6 Start Over
- [ ] **Test:** Click "Start Over" after generation
  - **Expected:**
    - Both textareas cleared
    - Output card hidden
  - **Edge Cases:**
    - Click during generation (should still work)

---

## 5. Admin Panel Tests

### 5.1 Dealers List Page
- [ ] **Test:** Visit `/a/dealers` as admin
  - **Expected:**
    - Stats cards show correct totals
    - Table lists all dealers
    - Generation counts accurate
- [ ] **Test:** Empty state (no dealers)
  - **Expected:** Friendly message, no errors

### 5.2 Dealer Stats Display
- [ ] **Test:** Verify stats calculations
  - **Expected:**
    - Total Dealers count
    - Active Dealers count
    - Total Generations sum
  - **Note:** Manually verify against database

### 5.3 Dealer Table Data
- [ ] **Test:** Verify table shows correct data
  - **Columns:** Dealership Name, Org ID, Description Length, Status, Created Date
  - **Edge Cases:**
    - Long dealership names (should truncate or wrap)
    - Missing dealership_name (should show org name)

---

## 6. API Endpoint Tests

### 6.1 `/api/dealer/info`
- [ ] **Test:** GET request while authenticated with org
  - **Expected:** Returns `dealership_name` and `logo_url`
- [ ] **Test:** GET request without org
  - **Expected:** Returns defaults: "AutoDescriptor" and null
- [ ] **Test:** GET request not authenticated
  - **Expected:** 401 Unauthorized

### 6.2 `/api/dealer/settings`
- [ ] **Test:** GET request
  - **Expected:** Returns dealer settings or defaults
- [ ] **Test:** POST request with valid data
  - **Expected:** Settings saved, success response
- [ ] **Test:** POST request without org
  - **Expected:** 400 Bad Request

### 6.3 Impersonation cookie
- [ ] **Test:** Regular user sets `impersonating_dealer_id` by hand, then GETs and POSTs `/api/dealer/settings`
  - **Expected:** Cookie ignored; only their own dealership is read or changed
- [ ] **Test:** Admin impersonates a dealer
  - **Expected:** That dealer's settings are read and changed

### 6.4 `/api/onboarding/create`
- [ ] **Test:** POST with valid dealership name
  - **Expected:**
    - Clerk org created
    - Dealer record created
    - User added to org
- [ ] **Test:** POST with empty name
  - **Expected:** 400 Bad Request
- [ ] **Test:** POST fails to create DB record
  - **Expected:** Clerk org cleaned up (should not orphan)

### 6.5 Joining a dealership (invitation only)
- [ ] **Test:** User with a pending Clerk invitation opens `/u/onboarding`
  - **Expected:** The invited dealership is offered; joining works
- [ ] **Test:** User with no invitation
  - **Expected:** Can only create a dealership; no list of other dealerships
- [ ] **Test:** POST `/api/onboarding/join`, GET `/api/onboarding/dealers`
  - **Expected:** 404

### 6.6 `/api/admin/dealers`
- [ ] **Test:** GET as admin user
  - **Expected:** Returns all dealers with counts
- [ ] **Test:** GET as regular user
  - **Expected:** 401 Unauthorized

### 6.7 `/api/chat` (OpenAI Integration)
- [ ] **Test:** POST with vehicle details
  - **Expected:** Returns AI-generated description
- [ ] **Test:** POST without authentication
  - **Expected:** 401 Unauthorized
- [ ] **Test:** POST without org
  - **Expected:** Should handle gracefully (use defaults)
- [ ] **Test:** OpenAI API error
  - **Expected:** Error response, not 500 crash

---

## 7. Database Tests

### 7.1 Schema Verification
- [ ] **Test:** Run `SAFE_DATABASE_SCHEMA.sql` on fresh database
  - **Expected:** All tables, indexes, policies, triggers created
- [ ] **Test:** Run schema again on existing database
  - **Expected:** No errors, idempotent (safe to re-run)

### 7.2 Dealer Record Creation
- [ ] **Test:** Create dealer via onboarding
  - **Expected:** Record appears in `dealers` table with all fields
- [ ] **Test:** Update dealer settings
  - **Expected:** `updated_at` timestamp updates

### 7.3 Usage Logs (when implemented)
- [ ] **Test:** Generate description
  - **Expected:** Log entry created in `usage_logs` table
  - **Fields:** clerk_user_id, clerk_org_id, dealer_id, input_data, output_text, tokens_used

### 7.4 RLS Policies
- [ ] **Test:** Direct database query with service role key
  - **Expected:** Full access to all tables
- [ ] **Test:** Query with anon key
  - **Expected:** Blocked by RLS policies

---

## 8. Middleware & Route Protection Tests

### 8.1 Public Routes
- [ ] **Test:** Access `/` without auth
  - **Expected:** Landing page loads
- [ ] **Test:** Access `/sign-in` and `/sign-up` without auth
  - **Expected:** Clerk modals work

### 8.2 Protected Routes
- [ ] **Test:** Access `/u/generate` without auth
  - **Expected:** Redirect to `/`
- [ ] **Test:** Access `/u/settings` without auth
  - **Expected:** Redirect to `/`

### 8.3 Admin Routes
- [ ] **Test:** Access `/a/dealers` without SynergyMedia org
  - **Expected:** Redirect to `/u/generate`
- [ ] **Test:** Access `/api/admin/dealers` without admin org
  - **Expected:** 401 Unauthorized

### 8.4 Onboarding Route
- [ ] **Test:** Access `/u/onboarding` without auth
  - **Expected:** Allowed (public route)
- [ ] **Test:** Access `/u/onboarding` with auth + org
  - **Expected:** Should redirect to generate (edge case to consider)

---

## 9. Integration Tests

### 9.1 Full User Journey - New Dealership
1. Sign up with new email
2. Create new dealership in onboarding
3. Verify redirect to `/u/generate`
4. Upload logo in Clerk Dashboard
5. Verify logo appears in navigation
6. Update settings (name, language, length, closing)
7. Generate a description
8. Copy description
9. Log out

### 9.2 Full User Journey - Join Existing
1. Create dealer A with user A
2. Sign up with user B
3. Join dealer A from onboarding dropdown
4. Verify user B sees dealer A's branding
5. Verify both users share same settings

### 9.3 Full Admin Journey
1. Create SynergyMedia org in Clerk
2. Add admin user to SynergyMedia
3. Add `ADMIN_ORG_ID` to env
4. Log in as admin
5. Visit `/a/dealers`
6. Verify can see all dealers
7. Verify regular users can't access admin routes

---

## 10. Error Handling & Edge Cases

### 10.1 Network Errors
- [ ] **Test:** Disconnect internet during API call
  - **Expected:** Error message shown, graceful degradation
- [ ] **Test:** Slow network (throttle to 3G)
  - **Expected:** Loading states shown, no timeout errors

### 10.2 External Service Failures
- [ ] **Test:** Clerk API down
  - **Expected:** Auth fails gracefully, error message shown
- [ ] **Test:** Supabase API down
  - **Expected:** Database operations fail gracefully
- [ ] **Test:** OpenAI API down
  - **Expected:** Generate button shows error, doesn't crash

### 10.3 Data Validation
- [ ] **Test:** XSS attempt in dealership name
  - **Expected:** Input sanitized, no script execution
- [ ] **Test:** SQL injection in inputs
  - **Expected:** Parameterized queries prevent injection
- [ ] **Test:** Extremely large file upload for logo
  - **Expected:** Clerk handles size limits

### 10.4 Browser Compatibility
- [ ] **Test:** Chrome (latest)
- [ ] **Test:** Firefox (latest)
- [ ] **Test:** Safari (latest)
- [ ] **Test:** Edge (latest)
- [ ] **Test:** Mobile browsers (iOS Safari, Chrome Android)

### 10.5 Responsive Design
- [ ] **Test:** Mobile (375px width)
  - **Expected:** Navigation stacks properly, all features accessible
- [ ] **Test:** Tablet (768px width)
  - **Expected:** Layout adjusts appropriately
- [ ] **Test:** Desktop (1920px width)
  - **Expected:** Content centered, not stretched

---

## 11. Performance Tests

### 11.1 Page Load Times
- [ ] **Test:** Measure time to interactive for each page
  - **Target:** < 2 seconds on 3G
- [ ] **Test:** Bundle size analysis
  - **Tool:** `npm run build` → Check output sizes

### 11.2 API Response Times
- [ ] **Test:** `/api/dealer/info` response time
  - **Target:** < 200ms
- [ ] **Test:** `/api/chat` response time
  - **Target:** < 10 seconds (depends on OpenAI)

### 11.3 Database Query Performance
- [ ] **Test:** Admin dealers list with 100+ dealers
  - **Expected:** < 1 second load time
- [ ] **Test:** Check if indexes are being used
  - **Tool:** Supabase query analyzer

---

## 12. Security Tests

### 12.1 Authentication Bypass Attempts
- [ ] **Test:** Manually craft JWT token
  - **Expected:** Clerk validation rejects invalid tokens
- [ ] **Test:** Try accessing API without token
  - **Expected:** 401 Unauthorized

### 12.2 Authorization Bypass Attempts
- [ ] **Test:** Regular user tries to access admin API with modified request
  - **Expected:** Middleware rejects based on org ID
- [ ] **Test:** User from org A tries to access org B's data
  - **Expected:** Blocked by auth checks

### 12.3 Data Exposure
- [ ] **Test:** Check API responses for sensitive data
  - **Expected:** No passwords, API keys, or internal IDs exposed
- [ ] **Test:** Check browser DevTools Network tab
  - **Expected:** No sensitive data in URLs or headers

---

## 13. Accessibility Tests

### 13.1 Keyboard Navigation
- [ ] **Test:** Tab through all interactive elements
  - **Expected:** Logical tab order, all elements reachable
- [ ] **Test:** Submit forms with Enter key
  - **Expected:** Forms submit correctly

### 13.2 Screen Reader Compatibility
- [ ] **Test:** Use screen reader (NVDA, VoiceOver)
  - **Expected:** All content accessible, proper ARIA labels

### 13.3 Color Contrast
- [ ] **Test:** Run Lighthouse accessibility audit
  - **Target:** Score > 90

---

## 14. Deployment Tests (Production)

### 14.1 Environment Variables
- [ ] **Test:** Verify all env vars set in Vercel
  - **Required:** CLERK keys, OPENAI_API_KEY, SUPABASE keys, ADMIN_ORG_ID

### 14.2 Domain & SSL
- [ ] **Test:** HTTPS working
- [ ] **Test:** Custom domain configured (if applicable)

### 14.3 Build Success
- [ ] **Test:** `npm run build` succeeds
  - **Expected:** No errors, build output < 5MB

### 14.4 Production Smoke Test
- [ ] **Test:** Sign up, onboard, generate description on production
  - **Expected:** All critical paths work

---

## Test Checklist Summary

Total Tests: **~150 test cases**

### Critical (Must Pass Before Launch)
- [ ] Authentication & authorization working
- [ ] Onboarding flow (create & join)
- [ ] Generate descriptions
- [ ] Settings save correctly
- [ ] Admin panel loads for admins only
- [ ] No security vulnerabilities

### High Priority (Should Pass Before Launch)
- [ ] Navigation displays correctly
- [ ] Logo display and fallbacks
- [ ] API error handling
- [ ] Responsive design works

### Medium Priority (Nice to Have)
- [ ] Performance benchmarks met
- [ ] Accessibility score > 90
- [ ] All edge cases handled

### Low Priority (Post-Launch)
- [ ] Browser compatibility (older versions)
- [ ] Extensive performance testing
- [ ] Load testing with many users

---

## Bug Tracking

When bugs are found during testing, log them here:

| # | Description | Severity | Status | Notes |
|---|-------------|----------|--------|-------|
| 1 | Example bug | High | Fixed | Fixed in commit abc123 |

**Severity Levels:**
- **Critical:** Blocks core functionality, must fix immediately
- **High:** Important feature broken, fix before launch
- **Medium:** Feature partially broken, fix soon
- **Low:** Minor issue, can fix post-launch

---

## Testing Tools

**Recommended:**
- Chrome DevTools (Network, Console, Lighthouse)
- Postman or Insomnia (API testing)
- React DevTools (component inspection)
- Clerk Dashboard (user management)
- Supabase Dashboard (database queries)

**Optional:**
- Playwright or Cypress (automated E2E tests)
- Jest (unit tests)
- k6 or Artillery (load testing)
