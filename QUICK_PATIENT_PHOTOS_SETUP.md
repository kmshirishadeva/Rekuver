# Quick Setup: Patient Photos Bucket

## ⚡ 2-Minute Fix for Patient Signup Image Uploads

You're getting "new row violates row-level security policy" because the `patient-photos` bucket needs a storage policy.

### Step 1: Create the Bucket (If Not Exists)

1. Go to **Supabase Dashboard** → **Storage**
2. Click **"New bucket"**
3. Fill in:
   - **Name**: `patient-photos` (exactly this, case-sensitive)
   - **Public**: ✅ **Yes** (check this - profile photos should be public)
4. Click **"Create bucket"**

### Step 2: Create INSERT Policy

1. Go to **Storage** → **`patient-photos`** → **Policies** tab
2. Click **"New Policy"**
3. Select **"For full customization"**
4. Fill in:
   - **Policy Name**: `Patients can upload their photos`
   - **Allowed Operations**: ✅ **INSERT** (check this)
   - **Target Roles**: `authenticated`
   - **Policy Definition** (paste this):
     ```sql
     (bucket_id = 'patient-photos'::text)
     ```
5. Click **"Review"** then **"Save policy"**

### Step 3: Done! ✅

Try uploading a profile photo in the patient signup form again. It should work now!

---

## 📋 What This Policy Does

- Allows any authenticated user to upload photos to `patient-photos` bucket
- Since the bucket is public, anyone can view the photos (no SELECT policy needed)
- Only authenticated users can upload (INSERT policy required)

---

## 🐛 Still Not Working?

1. **Make sure you're logged in** - Policies only work for authenticated users
2. **Check bucket name** - Must be exactly `patient-photos` (lowercase, no spaces)
3. **Verify policy exists** - Go to Storage → `patient-photos` → Policies, you should see the policy listed
4. **Wait a few seconds** - Policies sometimes take a moment to propagate

---

## 📖 For All Buckets

See `ALL_STORAGE_BUCKETS_AND_POLICIES.md` for complete setup of all 5 buckets.

