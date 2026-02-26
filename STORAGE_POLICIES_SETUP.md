# Storage Policies Setup Guide

## ⚠️ Important: Storage policies cannot be created via SQL

Supabase Storage policies must be created through the **Dashboard UI** or **Management API**. The `storage.objects` table is managed by Supabase and regular SQL users don't have owner privileges.

## ✅ Quick Fix: Via Supabase Dashboard (Recommended - 3 minutes)

### Step 1: Go to Storage Policies

1. **Go to Supabase Dashboard**
   - Visit [https://app.supabase.com](https://app.supabase.com)
   - Select your project

2. **Navigate to Storage**
   - Click **Storage** in the left sidebar
   - Click on **`patient-documents`** bucket

3. **Go to Policies Tab**
   - Click on **Policies** tab at the top
   - You should see "No policies created yet" or a list of existing policies

### Step 2: Create INSERT Policy (Upload)

1. Click **"New Policy"** button
2. Select **"For full customization"** (don't use templates)
3. Fill in the form:
   - **Policy Name**: `Patients can upload to patient-documents`
   - **Allowed Operations**: ✅ **INSERT** (check this)
   - **Target Roles**: `authenticated`
   - **Policy Definition** (paste this in the text area):
     ```sql
     (bucket_id = 'patient-documents'::text)
     ```
4. Click **"Review"** then **"Save policy"**

### Step 3: Create SELECT Policy (Read)

1. Click **"New Policy"** button again
2. Select **"For full customization"**
3. Fill in the form:
   - **Policy Name**: `Patients can read from patient-documents`
   - **Allowed Operations**: ✅ **SELECT** (check this)
   - **Target Roles**: `authenticated`
   - **Policy Definition**:
     ```sql
     (bucket_id = 'patient-documents'::text)
     ```
4. Click **"Review"** then **"Save policy"**

### Step 4: Create DELETE Policy (Delete)

1. Click **"New Policy"** button again
2. Select **"For full customization"**
3. Fill in the form:
   - **Policy Name**: `Patients can delete from patient-documents`
   - **Allowed Operations**: ✅ **DELETE** (check this)
   - **Target Roles**: `authenticated`
   - **Policy Definition**:
     ```sql
     (bucket_id = 'patient-documents'::text)
     ```
4. Click **"Review"** then **"Save policy"**

### Step 5: Verify

After creating all 3 policies, you should see:
- ✅ Patients can upload to patient-documents (INSERT)
- ✅ Patients can read from patient-documents (SELECT)
- ✅ Patients can delete from patient-documents (DELETE)

**Done!** ✅ Try uploading your file again.

---

## 🔒 More Secure Policy (User-specific folders)

If you want users to only access their own files (recommended for production), use these policies instead:

### INSERT Policy:
**Policy Definition**:
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

### SELECT Policy:
**Policy Definition**:
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

### DELETE Policy:
**Policy Definition**:
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

This ensures users can only access files in folders named with their user ID (e.g., `lab-prescriptions/{user-id}/file.pdf`).

---

## 🚀 Alternative: Using Supabase Management API (Advanced)

If you have the `SUPABASE_SERVICE_ROLE_KEY`, you can use the Management API to create policies programmatically. However, the Dashboard method above is simpler and recommended.

---

## 📋 Policy Summary

| Policy Name | Operation | Target | Purpose |
|------------|-----------|--------|---------|
| Patients can upload to patient-documents | INSERT | authenticated | Allow file uploads |
| Patients can read from patient-documents | SELECT | authenticated | Allow file downloads/views |
| Patients can delete from patient-documents | DELETE | authenticated | Allow file deletion |

---

## ✅ Verification Checklist

After setting up policies, verify:

- [ ] Bucket `patient-documents` exists
- [ ] Bucket is set to **Private** (not Public)
- [ ] 3 policies are created (INSERT, SELECT, DELETE)
- [ ] All policies target `authenticated` role
- [ ] Policy definitions use `bucket_id = 'patient-documents'::text`
- [ ] You're logged in as a patient when testing upload

---

## 🐛 Troubleshooting

### Still getting "Permission denied"?

1. **Check if you're logged in**
   - Make sure you're authenticated as a patient
   - The policies only work for `authenticated` users

2. **Verify policies exist**
   - Go to Storage → `patient-documents` → Policies
   - You should see 3 policies listed

3. **Check bucket name**
   - Make sure bucket name is exactly `patient-documents` (case-sensitive)
   - No extra spaces

4. **Try simpler policy first**
   - Use the basic policy without folder restrictions
   - `(bucket_id = 'patient-documents'::text)`

5. **Check RLS is enabled**
   - In Supabase Dashboard, go to Storage → `patient-documents`
   - RLS should be enabled (it's usually enabled by default for private buckets)

---

## 📖 What These Policies Do

- **INSERT Policy**: Allows authenticated users to upload files to the bucket
- **SELECT Policy**: Allows authenticated users to read/download files from the bucket
- **DELETE Policy**: Allows authenticated users to delete files from the bucket

The folder-based policies (more secure) restrict access to files in folders matching the user's ID.

---

## 💡 Quick Reference

**For basic access** (all authenticated users can access all files):
```sql
(bucket_id = 'patient-documents'::text)
```

**For user-specific access** (users can only access their own files):
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```
