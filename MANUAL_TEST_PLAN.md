# DealerDescriptionsPro - Manual Test Plan

**Version:** 1.0
**Date:** December 13, 2025
**Environment:** Production (Deployed Version)

---

## 📋 Pre-Test Setup

### What You'll Need:
- [ ] 3 different email addresses (for testing different user scenarios)
- [ ] Access to your Supabase dashboard
- [ ] Access to your Clerk dashboard
- [ ] Notepad for recording test results
- [ ] Production URL ready

### Before You Start:
1. Open Supabase Dashboard → Table Editor → `dealers` table
2. Open Clerk Dashboard → Organizations
3. Open production URL in **incognito/private browser window** (to start fresh)

---

## 🧪 TEST SUITE 1: NEW USER SIGNUP & ORG CREATION

**Goal:** Verify new user can sign up and create a dealership successfully

### Test 1.1: Landing Page Display
**Steps:**
1. Navigate to production URL
2. Observe landing page

**Expected Results:**
- [ ] Page loads without errors
- [ ] "DealerDescriptionsPro" branding visible
- [ ] "Get Started" and "Sign In" buttons visible
- [ ] Hero section with features displayed
- [ ] No console errors in browser DevTools

**Actual Results:**
```
Pass/Fail: _______
Notes: ___________________________________________
```

---

### Test 1.2: User Sign Up
**Steps:**
1. Click "Get Started" button
2. Enter Email #1: `test1@yourdomain.com`
3. Complete Clerk signup flow (email verification if required)
4. Wait for redirect

**Expected Results:**
- [ ] Clerk modal opens
- [ ] Email verification process works
- [ ] After signup, redirected to `/u/onboarding`
- [ ] Onboarding page loads with "Welcome to DealerDescriptionsPro!" header
- [ ] Dropdown shows "→ Create New Dealership"

**Actual Results:**
```
Pass/Fail: _______
Redirected to: ___________________
Notes: ___________________________________________
```

---

### Test 1.3: Create New Dealership
**Steps:**
1. On onboarding page, ensure "→ Create New Dealership" is selected
2. Enter dealership name: `Sunrise Auto Group`
3. Click "Create Dealership" button
4. Wait for redirect (may take 1-2 seconds)

**Expected Results:**
- [ ] Button shows "Setting up..." briefly
- [ ] Redirected to `/u/generate` page
- [ ] Navigation bar shows "Sunrise Auto Group" (or company name)
- [ ] No error messages displayed
- [ ] Page loads successfully with vehicle input fields

**Actual Results:**
```
Pass/Fail: _______
Redirected to: ___________________
Navigation shows: ___________________
Notes: ___________________________________________
```

---

### Test 1.4: Verify Dealer Record Created in Database
**Steps:**
1. Go to Supabase Dashboard → Table Editor → `dealers`
2. Find the newest record
3. Verify details

**Expected Results:**
- [ ] New dealer record exists
- [ ] `dealership_name` = "Sunrise Auto Group"
- [ ] `clerk_org_id` starts with `org_`
- [ ] `status` = "active"
- [ ] `description_length` = 650 (default)
- [ ] `language` = "en"
- [ ] `closing_paragraph` has default text
- [ ] `created_at` timestamp is recent (within last minute)

**Actual Results:**
```
Pass/Fail: _______
Record ID: ___________________
Clerk Org ID: ___________________
Created At: ___________________
Notes: ___________________________________________
```

---

### Test 1.5: Verify Clerk Organization Created
**Steps:**
1. Go to Clerk Dashboard → Organizations
2. Find "Sunrise Auto Group"
3. Check members

**Expected Results:**
- [ ] Organization "Sunrise Auto Group" exists
- [ ] Your test user is listed as a member
- [ ] Role is "Admin" or "org:admin"
- [ ] Organization ID matches `clerk_org_id` in Supabase

**Actual Results:**
```
Pass/Fail: _______
Org ID in Clerk: ___________________
Matches Supabase: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 2: GENERATE VEHICLE DESCRIPTIONS

**Goal:** Verify AI description generation works correctly

### Test 2.1: Generate Basic Description
**Steps:**
1. Still logged in as Test User 1, on `/u/generate` page
2. Paste this in "Vehicle Details" field:
   ```
   2020 Honda Accord EX-L
   Mileage: 45,000
   Color: Sonic Gray Pearl
   Features: Leather seats, sunroof, navigation, blind spot monitoring, adaptive cruise control
   ```
3. Leave "Special Notes" empty
4. Click "Generate Description"
5. Wait for generation (may take 5-10 seconds)

**Expected Results:**
- [ ] Button shows "Generating..." with spinner
- [ ] After 5-10 seconds, description appears
- [ ] Description mentions Honda Accord, key features
- [ ] Description includes closing paragraph with dealership context
- [ ] "Copy" button appears
- [ ] No error messages

**Actual Results:**
```
Pass/Fail: _______
Generation time: _______ seconds
Description quality: Good/Fair/Poor
Description length: _______ characters
Notes: ___________________________________________
```

---

### Test 2.2: Copy Description to Clipboard
**Steps:**
1. After description generates, click "Copy" button
2. Open a text editor and paste (Ctrl+V or Cmd+V)

**Expected Results:**
- [ ] Alert shows "Description copied to clipboard!"
- [ ] Pasted text matches the generated description exactly
- [ ] No formatting issues

**Actual Results:**
```
Pass/Fail: _______
Notes: ___________________________________________
```

---

### Test 2.3: Generate with Special Notes
**Steps:**
1. Click "Start Over"
2. Paste in "Vehicle Details":
   ```
   2019 Toyota RAV4 Limited
   52,000 miles
   White exterior, black interior
   AWD, heated seats, power liftgate
   ```
3. Paste in "Special Notes":
   ```
   One owner, clean Carfax, all service records available, non-smoker vehicle, garage kept
   ```
4. Click "Generate Description"

**Expected Results:**
- [ ] Description mentions special notes (one owner, clean Carfax, etc.)
- [ ] Description quality is good and incorporates all details
- [ ] Different tone/content than first generation

**Actual Results:**
```
Pass/Fail: _______
Special notes included: Yes/No
Notes: ___________________________________________
```

---

### Test 2.4: Verify Usage Log Created
**Steps:**
1. Go to Supabase Dashboard → Table Editor → `usage_logs`
2. Sort by `created_at` DESC (newest first)
3. Check last 2 records (your 2 generations)

**Expected Results:**
- [ ] 2 new usage log records exist
- [ ] `clerk_org_id` matches your org
- [ ] `dealer_id` matches your dealer record ID
- [ ] `input_data` contains vehicle details (may be truncated)
- [ ] `output_text` contains generated description
- [ ] `tokens_used` is a number > 0
- [ ] `output_length` matches description word count approximately

**Actual Results:**
```
Pass/Fail: _______
Logs found: _______ records
Tokens used (total): _______
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 3: USER SETTINGS

**Goal:** Verify dealer can customize settings

### Test 3.1: Access Settings Page
**Steps:**
1. Click on user menu/avatar in top right
2. Look for "Settings" or navigate to `/u/settings`

**Expected Results:**
- [ ] Settings page loads
- [ ] Shows current dealership name
- [ ] Shows description length setting
- [ ] Shows language dropdown
- [ ] Shows closing paragraph textarea

**Actual Results:**
```
Pass/Fail: _______
Current settings loaded: Yes/No
Notes: ___________________________________________
```

---

### Test 3.2: Update Dealership Settings
**Steps:**
1. On settings page, change:
   - Dealership Name: `Sunrise Auto Group - Premium Used Cars`
   - Description Length: `800`
   - Language: Keep as `English`
   - Closing Paragraph:
     ```
     Visit Sunrise Auto Group today! Call us at (555) 123-4567 or stop by our showroom at 123 Main Street. We're open 7 days a week and offer financing options for all credit types.
     ```
2. Click "Save Settings" or similar
3. Wait for confirmation

**Expected Results:**
- [ ] Button shows saving state
- [ ] Success message appears ("Settings saved" or similar)
- [ ] Page updates with new values
- [ ] No errors

**Actual Results:**
```
Pass/Fail: _______
Success message: ___________________
Notes: ___________________________________________
```

---

### Test 3.3: Verify Settings in Database
**Steps:**
1. Go to Supabase → `dealers` table
2. Find your dealer record
3. Check fields

**Expected Results:**
- [ ] `dealership_name` updated to new value
- [ ] `description_length` = 800
- [ ] `closing_paragraph` updated to new text
- [ ] `updated_at` timestamp is recent

**Actual Results:**
```
Pass/Fail: _______
DB values match UI: Yes/No
Notes: ___________________________________________
```

---

### Test 3.4: Generate with New Settings
**Steps:**
1. Go back to `/u/generate`
2. Generate a new description (any vehicle details)
3. Check the output

**Expected Results:**
- [ ] Generated description is ~800 characters (longer than before)
- [ ] Closing paragraph matches your custom text
- [ ] Mentions dealership name, phone number, address from closing

**Actual Results:**
```
Pass/Fail: _______
Description length: _______ characters
Custom closing present: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 4: SECOND USER - JOIN EXISTING ORG

**Goal:** Verify second user can join existing dealership

### Test 4.1: Sign Up Second User
**Steps:**
1. **LOG OUT** (important!)
2. Open new incognito window
3. Go to production URL
4. Sign up with Email #2: `test2@yourdomain.com`
5. Complete signup
6. Should land on `/u/onboarding`

**Expected Results:**
- [ ] New user successfully created
- [ ] Redirected to onboarding page
- [ ] Dropdown shows "→ Create New Dealership" AND existing dealerships

**Actual Results:**
```
Pass/Fail: _______
Existing orgs visible in dropdown: Yes/No
Notes: ___________________________________________
```

---

### Test 4.2: Join Existing Dealership
**Steps:**
1. In dropdown, select "Sunrise Auto Group - Premium Used Cars" (or whatever it shows)
2. Click "Join Dealership"
3. Wait for redirect

**Expected Results:**
- [ ] Button shows "Setting up..."
- [ ] Redirected to `/u/generate`
- [ ] Navigation shows "Sunrise Auto Group - Premium Used Cars"
- [ ] No errors

**Actual Results:**
```
Pass/Fail: _______
Successfully joined: Yes/No
Notes: ___________________________________________
```

---

### Test 4.3: Verify Second User in Clerk
**Steps:**
1. Go to Clerk Dashboard → Organizations → "Sunrise Auto Group"
2. Check members list

**Expected Results:**
- [ ] 2 members listed (Test User 1 and Test User 2)
- [ ] Both have appropriate roles
- [ ] Test User 2 shows as recently added

**Actual Results:**
```
Pass/Fail: _______
Total members: _______
Notes: ___________________________________________
```

---

### Test 4.4: Verify Settings Inherited
**Steps:**
1. Still as Test User 2, go to `/u/settings`
2. Check values

**Expected Results:**
- [ ] Settings page shows same values as Test User 1 set
- [ ] Dealership name matches
- [ ] Description length = 800
- [ ] Custom closing paragraph visible

**Actual Results:**
```
Pass/Fail: _______
Settings match: Yes/No
Notes: ___________________________________________
```

---

### Test 4.5: Generate as Second User
**Steps:**
1. As Test User 2, generate a description
2. Check Supabase `usage_logs`

**Expected Results:**
- [ ] Description generates successfully
- [ ] Uses org settings (800 chars, custom closing)
- [ ] New usage log created
- [ ] `clerk_user_id` is Test User 2's ID
- [ ] `clerk_org_id` same as Test User 1
- [ ] `dealer_id` same as Test User 1

**Actual Results:**
```
Pass/Fail: _______
Multi-user tracking works: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 5: THIRD USER - CREATE NEW ORG

**Goal:** Verify multiple independent dealerships can exist

### Test 5.1: Create Second Dealership
**Steps:**
1. **LOG OUT**
2. New incognito window
3. Sign up with Email #3: `test3@yourdomain.com`
4. On onboarding, select "→ Create New Dealership"
5. Enter name: `Metro Motors Downtown`
6. Click "Create Dealership"

**Expected Results:**
- [ ] New org created successfully
- [ ] Redirected to `/u/generate`
- [ ] Navigation shows "Metro Motors Downtown"
- [ ] Completely separate from Sunrise Auto Group

**Actual Results:**
```
Pass/Fail: _______
Notes: ___________________________________________
```

---

### Test 5.2: Verify Data Isolation
**Steps:**
1. As Test User 3, go to `/u/settings`
2. Check settings
3. Generate a description

**Expected Results:**
- [ ] Settings show DEFAULT values (not Sunrise Auto Group's custom settings)
- [ ] Dealership name = "Metro Motors Downtown"
- [ ] Description length = 650 (default)
- [ ] Closing paragraph is default template
- [ ] Generated description uses Metro Motors branding

**Actual Results:**
```
Pass/Fail: _______
Data properly isolated: Yes/No
Notes: ___________________________________________
```

---

### Test 5.3: Verify in Database
**Steps:**
1. Go to Supabase → `dealers` table
2. Count total dealers

**Expected Results:**
- [ ] 2 dealer records exist:
  - "Sunrise Auto Group - Premium Used Cars"
  - "Metro Motors Downtown"
- [ ] Different `clerk_org_id` values
- [ ] Different settings
- [ ] Both status = "active"

**Actual Results:**
```
Pass/Fail: _______
Total dealers: _______
Properly separated: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 6: ADMIN FEATURES (If Admin Configured)

**Goal:** Verify admin can manage all dealerships

**Prerequisites:** You must be logged in as a user who is a member of the SynergyMedia admin organization

### Test 6.1: Access Admin Panel
**Steps:**
1. Log in as admin user
2. Navigate to `/a/dealers` or look for admin menu

**Expected Results:**
- [ ] Admin dealers page loads
- [ ] Shows list of ALL dealers (Sunrise + Metro Motors)
- [ ] Shows dealer statistics
- [ ] No permission errors

**Actual Results:**
```
Pass/Fail: _______
Dealers visible: _______
Notes: ___________________________________________
```

---

### Test 6.2: View Dealer Details
**Steps:**
1. On admin dealers page, find "Sunrise Auto Group"
2. Click edit or view details

**Expected Results:**
- [ ] Can see dealer details
- [ ] Shows generation count
- [ ] Shows settings
- [ ] Shows created date

**Actual Results:**
```
Pass/Fail: _______
Generation count shown: _______
Notes: ___________________________________________
```

---

### Test 6.3: Admin Create New Dealer
**Steps:**
1. Click "Add Dealer" or similar button
2. Fill in:
   - Dealership Name: `Test Admin Created Dealer`
   - User Email: `admin-test@yourdomain.com`
   - User Name: `Test Admin User`
3. Submit

**Expected Results:**
- [ ] Dealer created successfully
- [ ] Confirmation message appears
- [ ] New dealer appears in list
- [ ] Clerk org created
- [ ] Supabase dealer record created
- [ ] (Optional) Invitation sent to email

**Actual Results:**
```
Pass/Fail: _______
Dealer created: Yes/No
Notes: ___________________________________________
```

---

### Test 6.4: View Usage Logs
**Steps:**
1. Navigate to `/a/logs` or admin logs page
2. View all usage logs

**Expected Results:**
- [ ] Logs from ALL dealers visible
- [ ] Can see Sunrise Auto Group generations
- [ ] Can see Metro Motors generations
- [ ] Shows timestamps, token usage, dealer names
- [ ] Can filter or search (if implemented)

**Actual Results:**
```
Pass/Fail: _______
Total logs visible: _______
Notes: ___________________________________________
```

---

### Test 6.5: Manage System Prompt
**Steps:**
1. Navigate to `/a/settings` or admin settings
2. Look for prompt editor
3. View current active prompt

**Expected Results:**
- [ ] Can view active prompt
- [ ] Shows placeholders: `{{DESCRIPTION_LENGTH}}`, `{{CLOSING_PARAGRAPH}}`
- [ ] (Optional) Can edit and save
- [ ] Matches prompt in Supabase `prompts` table

**Actual Results:**
```
Pass/Fail: _______
Prompt visible: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 7: SYNC & ERROR HANDLING

**Goal:** Verify the sync system works and errors are handled gracefully

### Test 7.1: Webhook Sync Verification
**Steps:**
1. Go to Clerk Dashboard → Webhooks
2. Find webhook for `organization.created`
3. Check recent webhook deliveries

**Expected Results:**
- [ ] Webhook endpoint configured: `https://your-domain.com/api/webhooks/clerk`
- [ ] Recent deliveries show successful (200 status) for org creations
- [ ] Webhook secret is set

**Actual Results:**
```
Pass/Fail: _______
Recent webhooks successful: _______/_______
Notes: ___________________________________________
```

---

### Test 7.2: Login Sync Check (Fallback)
**Steps:**
1. Log out completely
2. Log back in as Test User 1 (Sunrise Auto Group)
3. Watch browser console for sync messages

**Expected Results:**
- [ ] Logs in successfully
- [ ] Redirected to `/u/generate` (not onboarding)
- [ ] No sync banner appears (dealer already exists)
- [ ] Console may show: `[SYNC] Dealer record already exists` or similar
- [ ] No errors

**Actual Results:**
```
Pass/Fail: _______
Console messages: ___________________
Notes: ___________________________________________
```

---

### Test 7.3: Verify No Duplicate Dealers
**Steps:**
1. Check Supabase `dealers` table
2. For each `clerk_org_id`, check uniqueness

**Expected Results:**
- [ ] No duplicate `clerk_org_id` values
- [ ] Each org has exactly ONE dealer record
- [ ] Total dealers = number of orgs created during tests

**Actual Results:**
```
Pass/Fail: _______
Total dealers: _______
Any duplicates: Yes/No
Notes: ___________________________________________
```

---

### Test 7.4: Manual Sync Test (If Dealer Missing)
**Steps:**
1. **Only if you want to test the fallback:**
   - In Supabase, temporarily delete one dealer record
   - Log in as that user
   - Observe behavior
2. **Skip this test if everything is working**

**Expected Results (If Testing):**
- [ ] Yellow sync banner appears
- [ ] Message: "Dealer Setup Incomplete"
- [ ] "Retry Setup" button visible
- [ ] Click retry → Dealer recreated
- [ ] Banner disappears
- [ ] Can use app normally

**Actual Results:**
```
Pass/Fail: _______
Banner appeared: Yes/No
Retry worked: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 8: NAVIGATION & UI

**Goal:** Verify all navigation and UI elements work

### Test 8.1: User Navigation
**Steps:**
1. Log in as any dealer user
2. Test all navigation links

**Expected Results:**
- [ ] Navigation bar shows dealership name/logo
- [ ] Can navigate to:
  - Generate page (`/u/generate`)
  - Settings page (`/u/settings`)
  - (Any other user pages)
- [ ] User menu/avatar shows options
- [ ] Logout works

**Actual Results:**
```
Pass/Fail: _______
All links work: Yes/No
Notes: ___________________________________________
```

---

### Test 8.2: Admin Navigation (If Admin)
**Steps:**
1. Log in as admin user
2. Test admin navigation

**Expected Results:**
- [ ] Admin menu visible
- [ ] Can navigate to:
  - Dealers page (`/a/dealers`)
  - Logs page (`/a/logs`)
  - Settings page (`/a/settings`)
- [ ] Can switch between admin and user views (if in multiple orgs)

**Actual Results:**
```
Pass/Fail: _______
Admin navigation works: Yes/No
Notes: ___________________________________________
```

---

### Test 8.3: Responsive Design (Mobile)
**Steps:**
1. Resize browser to mobile width (375px)
2. Or use browser DevTools device emulation
3. Navigate through key pages

**Expected Results:**
- [ ] Landing page responsive
- [ ] Onboarding page usable on mobile
- [ ] Generate page works on mobile
- [ ] Settings page accessible on mobile
- [ ] Navigation collapses appropriately
- [ ] No horizontal scrolling

**Actual Results:**
```
Pass/Fail: _______
Mobile experience: Good/Fair/Poor
Issues noted: ___________________
```

---

## 🧪 TEST SUITE 9: ERROR CASES

**Goal:** Verify error handling

### Test 9.1: Invalid Vehicle Details
**Steps:**
1. On generate page, enter very minimal input: `car`
2. Click generate

**Expected Results:**
- [ ] Either:
  - Description generates with note about limited information, OR
  - Error message asking for more details
- [ ] No application crash
- [ ] User can retry

**Actual Results:**
```
Pass/Fail: _______
Behavior: ___________________
Notes: ___________________________________________
```

---

### Test 9.2: Empty Form Submission
**Steps:**
1. Leave vehicle details completely empty
2. Click "Generate Description"

**Expected Results:**
- [ ] Button disabled, OR
- [ ] Error message appears
- [ ] Does not call API with empty input
- [ ] No console errors

**Actual Results:**
```
Pass/Fail: _______
Notes: ___________________________________________
```

---

### Test 9.3: Network Error Handling
**Steps:**
1. Open DevTools → Network tab
2. Enable "Offline" mode
3. Try to generate a description

**Expected Results:**
- [ ] Error message appears
- [ ] "Failed to generate description" or similar
- [ ] UI doesn't break
- [ ] Can retry after going back online

**Actual Results:**
```
Pass/Fail: _______
Error message shown: Yes/No
Notes: ___________________________________________
```

---

## 🧪 TEST SUITE 10: SECURITY & PERMISSIONS

**Goal:** Verify users can't access other dealers' data

### Test 10.1: URL Manipulation Test
**Steps:**
1. Log in as Test User 1 (Sunrise Auto Group)
2. Note your org ID from Supabase
3. Try to access another dealer's data by URL manipulation (if possible)

**Expected Results:**
- [ ] Cannot view other dealers' data
- [ ] Cannot edit other dealers' settings
- [ ] Either redirected or error message
- [ ] No unauthorized data access

**Actual Results:**
```
Pass/Fail: _______
Security enforced: Yes/No
Notes: ___________________________________________
```

---

### Test 10.2: Unauthenticated Access
**Steps:**
1. **LOG OUT completely**
2. Try to access: `/u/generate` directly

**Expected Results:**
- [ ] Redirected to landing page or sign-in
- [ ] Cannot access protected routes
- [ ] Middleware enforces authentication

**Actual Results:**
```
Pass/Fail: _______
Redirected to: ___________________
Notes: ___________________________________________
```

---

### Test 10.3: Non-Admin Access to Admin Routes
**Steps:**
1. Log in as Test User 1 (regular dealer user, NOT admin)
2. Try to access: `/a/dealers`

**Expected Results:**
- [ ] Redirected to user dashboard or error page
- [ ] Cannot access admin features
- [ ] Proper permission check enforced

**Actual Results:**
```
Pass/Fail: _______
Access denied: Yes/No
Notes: ___________________________________________
```

---

## 📊 FINAL VERIFICATION CHECKLIST

After completing all tests, verify these key metrics:

### Database State:
- [ ] Total dealers in Supabase = number of orgs created
- [ ] Total usage logs ≥ number of generations performed
- [ ] All dealer records have `status = 'active'`
- [ ] No duplicate `clerk_org_id` values
- [ ] All `clerk_org_id` values match orgs in Clerk

### Clerk State:
- [ ] All test organizations visible in Clerk Dashboard
- [ ] User memberships correct
- [ ] Webhook deliveries successful

### Functional State:
- [ ] All users can generate descriptions
- [ ] All users can update settings
- [ ] Settings changes persist
- [ ] Admin can view all dealers (if admin configured)
- [ ] No console errors on any page
- [ ] No broken images or UI elements

---

## 📝 TEST RESULTS SUMMARY

**Test Date:** _______________
**Tester Name:** _______________
**Production URL:** _______________

**Total Tests Run:** _______
**Tests Passed:** _______
**Tests Failed:** _______
**Pass Rate:** _______%

### Critical Issues Found:
```
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________
```

### Minor Issues Found:
```
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________
```

### Notes & Observations:
```
_________________________________________________
_________________________________________________
_________________________________________________
```

### Overall Assessment:
- [ ] **PASS** - System ready for production use
- [ ] **PASS with Minor Issues** - Can deploy, minor fixes needed
- [ ] **FAIL** - Critical issues must be fixed before production

---

## 🔧 POST-TEST CLEANUP (Optional)

If you want to clean up test data:

### Delete Test Dealers:
```sql
-- In Supabase SQL Editor
DELETE FROM usage_logs WHERE dealer_id IN (
  SELECT id FROM dealers WHERE dealership_name LIKE '%Test%' OR dealership_name LIKE '%Sunrise%'
);
DELETE FROM dealers WHERE dealership_name LIKE '%Test%' OR dealership_name LIKE '%Sunrise%';
```

### Delete Test Orgs in Clerk:
- Go to Clerk Dashboard → Organizations
- Delete test organizations manually

### Delete Test Users in Clerk:
- Go to Clerk Dashboard → Users
- Delete test users manually

---

**Happy Testing! 🎉**

If you find any issues, refer to `SYNC_FIX_SUMMARY.md` for troubleshooting guidance.
