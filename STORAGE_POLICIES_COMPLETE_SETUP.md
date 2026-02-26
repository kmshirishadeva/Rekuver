# Complete Storage Policies Setup Guide

This guide will help you set up storage policies for **ALL** buckets used in the Rekuver application.

## 📦 Required Buckets

The application uses these 5 buckets:

1. **`patient-documents`** (Private) - Patient prescriptions, lab reports
2. **`patient-photos`** (Public) - Patient profile photos
3. **`doctor-photos`** (Public) - Doctor profile photos  
4. **`doctor-documents`** (Private) - Doctor certificates, documents
5. **`lab-reports`** (Private) - Lab test reports

## ✅ Step 1: Create All Buckets (If Not Already Created)

Run the setup script:
```bash
npm run setup:storage
```

Or create them manually in Supabase Dashboard → Storage → New bucket

## ✅ Step 2: Set Up Storage Policies

### Policy 1: patient-documents (Private Bucket)

1. Go to **Storage** → **`patient-documents`** → **Policies**
2. Create 3 policies:

**INSERT Policy:**
- Name: `Patients can upload to patient-documents`
- Operations: ✅ INSERT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'patient-documents'::text)
  ```

**SELECT Policy:**
- Name: `Patients can read from patient-documents`
- Operations: ✅ SELECT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'patient-documents'::text)
  ```

**DELETE Policy:**
- Name: `Patients can delete from patient-documents`
- Operations: ✅ DELETE
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'patient-documents'::text)
  ```

---

### Policy 2: patient-photos (Public Bucket)

**Note:** Public buckets don't need policies for SELECT (anyone can read), but you still need INSERT/DELETE policies if you want to restrict who can upload.

1. Go to **Storage** → **`patient-photos`** → **Policies**

**INSERT Policy:**
- Name: `Patients can upload their photos`
- Operations: ✅ INSERT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'patient-photos'::text)
  ```

**DELETE Policy (Optional):**
- Name: `Patients can delete their photos`
- Operations: ✅ DELETE
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'patient-photos'::text)
  ```

---

### Policy 3: doctor-photos (Public Bucket)

1. Go to **Storage** → **`doctor-photos`** → **Policies**

**INSERT Policy:**
- Name: `Doctors can upload their photos`
- Operations: ✅ INSERT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'doctor-photos'::text)
  ```

**DELETE Policy (Optional):**
- Name: `Doctors can delete their photos`
- Operations: ✅ DELETE
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'doctor-photos'::text)
  ```

---

### Policy 4: doctor-documents (Private Bucket)

1. Go to **Storage** → **`doctor-documents`** → **Policies**

**INSERT Policy:**
- Name: `Doctors can upload their documents`
- Operations: ✅ INSERT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'doctor-documents'::text)
  ```

**SELECT Policy:**
- Name: `Doctors can read their documents`
- Operations: ✅ SELECT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'doctor-documents'::text)
  ```

**DELETE Policy:**
- Name: `Doctors can delete their documents`
- Operations: ✅ DELETE
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'doctor-documents'::text)
  ```

---

### Policy 5: lab-reports (Private Bucket)

1. Go to **Storage** → **`lab-reports`** → **Policies**

**INSERT Policy:**
- Name: `Labs can upload reports`
- Operations: ✅ INSERT
- Roles: `authenticated` (or `service_role` if uploading from backend)
- Policy:
  ```sql
  (bucket_id = 'lab-reports'::text)
  ```

**SELECT Policy:**
- Name: `Patients can read their lab reports`
- Operations: ✅ SELECT
- Roles: `authenticated`
- Policy:
  ```sql
  (bucket_id = 'lab-reports'::text)
  ```

---

## 🔒 More Secure User-Specific Policies (Optional)

If you want users to only access their own files, use these policies instead:

### For patient-documents (user-specific folders):

**INSERT Policy:**
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

**SELECT Policy:**
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

**DELETE Policy:**
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

This ensures files are stored in folders like: `lab-prescriptions/{user-id}/file.pdf`

---

## ✅ Verification Checklist

After setting up all policies:

- [ ] All 5 buckets exist
- [ ] `patient-documents` has 3 policies (INSERT, SELECT, DELETE)
- [ ] `patient-photos` has INSERT policy (public bucket)
- [ ] `doctor-photos` has INSERT policy (public bucket)
- [ ] `doctor-documents` has 3 policies (INSERT, SELECT, DELETE)
- [ ] `lab-reports` has INSERT and SELECT policies
- [ ] All policies target `authenticated` role
- [ ] Test file uploads work in signup form
- [ ] Test file uploads work in lab tests booking

---

## 🚀 Quick Setup Script

You can also create a simple script to verify all policies are set up. But remember: **policies must be created via Dashboard UI**, not SQL.

---

## 📝 Summary

| Bucket | Type | Policies Needed |
|--------|------|----------------|
| `patient-documents` | Private | INSERT, SELECT, DELETE |
| `patient-photos` | Public | INSERT (SELECT not needed) |
| `doctor-photos` | Public | INSERT (SELECT not needed) |
| `doctor-documents` | Private | INSERT, SELECT, DELETE |
| `lab-reports` | Private | INSERT, SELECT |

---

## 🎯 What Each Policy Does

- **INSERT**: Allows users to upload files
- **SELECT**: Allows users to read/download files (needed for private buckets)
- **DELETE**: Allows users to delete files (optional but recommended)

For **public buckets** (`patient-photos`, `doctor-photos`), SELECT policies are not needed because anyone can access public files. But you still need INSERT policies to control who can upload.

---

## 💡 Tips

1. **Start simple**: Use basic policies first `(bucket_id = 'bucket-name'::text)`
2. **Test uploads**: Try uploading after each policy is created
3. **Add security later**: Once basic uploads work, you can add user-specific folder policies
4. **Public vs Private**: Public buckets are easier but less secure. Use private for sensitive data.

---

## 🐛 Troubleshooting

### Upload still fails after creating policies?

1. **Wait a few seconds**: Policies sometimes take a moment to propagate
2. **Check you're logged in**: Policies only work for `authenticated` users
3. **Refresh the page**: Try refreshing and uploading again
4. **Check browser console**: Look for detailed error messages

### "Bucket not found" error?

- Make sure bucket name is exactly correct (case-sensitive)
- Run `npm run setup:storage` to create missing buckets

### "Permission denied" error?

- Check that policies are created in the Dashboard
- Verify policies target `authenticated` role
- Make sure you're logged in when testing

---

## ✅ All Set!

Once all policies are created, image uploads should work across the entire application:
- ✅ Patient signup (profile photos)
- ✅ Lab test booking (prescriptions)
- ✅ Doctor onboarding (photos and documents)
- ✅ Any other file uploads in the project

