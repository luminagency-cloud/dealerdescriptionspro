# DealerDescriptionsPro - Quick User Test

**Time:** 5-10 minutes
**What you need:** Email address, production URL

---

## ✅ TEST 1: Sign Up & Create Dealership (2 min)

1. Go to your production URL and click **"Get Started"**
3. Sign up with your email (keep test logins in the password manager, never in this file)
4. You should land on a welcome page
   * Clerk asks for an organization first then Select or Create Dealership
5. Enter dealership name: **"Test Motors"**
   *Internal Server error
6. Click **"Create Dealership"**

**✅ SUCCESS:** You're redirected to a page with vehicle input fields
**❌ FAIL:** Error message appears, or stuck on loading

---

## ✅ TEST 2: Generate Description (2 min)

1. Paste this in the **Vehicle Details** box:
   ```
   2020 Honda Accord
   50,000 miles
   Silver
   Leather seats, sunroof, navigation
   ```

2. Click **"Generate Description"**
3. Wait 5-10 seconds

**✅ SUCCESS:** Description appears with Honda Accord details
**❌ FAIL:** Error message or nothing happens

---

## ✅ TEST 3: Copy Description (30 sec)

1. Click the **"Copy"** button
2. Paste into notepad (Ctrl+V)

**✅ SUCCESS:** Text pastes correctly
**❌ FAIL:** Nothing happens or error

---

## ✅ TEST 4: Change Settings (2 min)

1. Look for **"Settings"** in menu (top right)
2. Click Settings
3. Change **Closing Paragraph** to:
   ```
   Call us at 555-1234 to schedule a test drive!
   ```
4. Click **"Save"**
5. Go back to **Generate** page
6. Generate another description (any car)

**✅ SUCCESS:** New description includes your phone number in closing
**❌ FAIL:** Old closing paragraph or error saving

---

## ✅ TEST 5: Second User (3 min) - OPTIONAL

1. **Log out**
2. Open **incognito/private window**
3. In the Clerk dashboard, invite a different email to **Test Motors**, then sign up with that email
4. On welcome page, **Join Test Motors** is already selected (people without an invitation can't see other dealerships)
5. Click **"Join Dealership"**

**✅ SUCCESS:** You're in, can generate descriptions
**❌ FAIL:** Error or can't join

---

## 📊 RESULTS

**Did all tests pass?**
- YES → You're good to go! ✅
- NO → Tell me which test failed and what error you saw

---

**That's it! 🎉**
