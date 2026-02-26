# Fix: Patient Photos Upload During Signup

## 🎯 The Problem

You're getting "new row violates row-level security policy" because:
- Photo upload happens **during signup** (before user is authenticated)
- The storage policy requires `authenticated` role
- During signup, the user is **not authenticated yet**

## ✅ Solution: Allow Anonymous Uploads for Signup

Since profile photos are public anyway, we can allow anonymous uploads during signup.

### Step 1: Go to Storage Policies

1. Go to **Supabase Dashboard** → **Storage** → **`patient-photos`** → **Policies**

### Step 2: Create/Update Policy

**Option A: If you already have a policy, DELETE it first, then create this:**

1. Click **"New Policy"**
2. Select **"For full customization"**
3. Fill in:
   - **Policy Name**: `Allow photo uploads during signup`
   - **Allowed Operations**: ✅ **INSERT** (check this)
   - **Target Roles**: 
     - ✅ `authenticated` (check this)
     - ✅ `anon` (check this - **THIS IS KEY!**)
   - **Policy Definition**:
     ```sql
     (bucket_id = 'patient-photos'::text)
     ```
4. Click **"Review"** then **"Save policy"**

### Step 3: Verify

- Go to **Policies** tab
- You should see the policy with both `authenticated` and `anon` roles
- Try uploading a photo in signup form again

---

## 🔒 Security Note

This is safe because:
- ✅ `patient-photos` bucket is **public** (anyone can view anyway)
- ✅ Only INSERT is allowed for anonymous users (they can't read private files)
- ✅ Profile photos are meant to be public
- ✅ After signup, users will be authenticated for future uploads

---

## 📋 Alternative: Upload After Authentication

If you prefer to keep it more secure, we can modify the signup flow to:
1. Create account first (authenticate)
2. Then upload photo (now authenticated)

But the current solution (allowing `anon` role) is fine for public profile photos.

---

## 🐛 Still Not Working?

1. **Check policy exists**: Storage → `patient-photos` → Policies → You should see the policy
2. **Check both roles**: Make sure `anon` AND `authenticated` are both checked
3. **Refresh page**: Try refreshing and uploading again
4. **Check bucket name**: Must be exactly `patient-photos` (lowercase, no spaces)

---

## ✅ Quick Checklist

- [ ] Bucket `patient-photos` exists and is **Public**
- [ ] Policy exists with **INSERT** operation
- [ ] Policy has **both** `authenticated` AND `anon` roles checked
- [ ] Policy definition: `(bucket_id = 'patient-photos'::text)`

