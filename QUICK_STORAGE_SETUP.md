# Quick Storage Setup Guide

## ⚡ Quick Fix: Create the Storage Bucket

You're getting the error "Bucket not found" because the Supabase Storage bucket hasn't been created yet. Here's the fastest way to fix it:

### Option 1: Manual Setup (Recommended - 2 minutes)

1. **Go to Supabase Dashboard**
   - Visit [https://app.supabase.com](https://app.supabase.com)
   - Select your project

2. **Navigate to Storage**
   - Click on **Storage** in the left sidebar
   - Click **"New bucket"** button

3. **Create the bucket:**
   - **Name**: `patient-documents` (exactly this name, case-sensitive)
   - **Public**: ❌ **No** (uncheck this - it should be private)
   - Click **"Create bucket"**

4. **Done!** ✅ Try uploading your prescription again.

### Option 2: Automated Setup Script

If you have your `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`:

```bash
npm run setup:storage
```

This will create all required buckets automatically.

---

## 📦 All Required Buckets

The application needs these buckets. Create them all at once:

| Bucket Name | Public | Purpose |
|------------|--------|---------|
| `patient-documents` | ❌ No | Patient prescriptions, lab reports |
| `doctor-photos` | ✅ Yes | Doctor profile photos |
| `doctor-documents` | ❌ No | Doctor certificates, documents |
| `lab-reports` | ❌ No | Lab test reports |

**For now, just create `patient-documents` to fix your immediate issue.**

---

## 🔒 Set Up Storage Policies (Optional but Recommended)

After creating the bucket, set up Row Level Security:

1. Go to Storage → `patient-documents` → **Policies**
2. Click **"New Policy"**
3. Select **"For full customization"**
4. Create this policy:

**Policy Name**: `Patients can upload their own documents`

**Policy SQL**:
```sql
(bucket_id = 'patient-documents'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

**Operations**: ✅ INSERT, ✅ SELECT

5. Click **"Review"** then **"Save policy"**

---

## ✅ Verification

After creating the bucket:
1. Go back to your lab test booking form
2. Try uploading a prescription file
3. It should work now! 🎉

---

## 📝 Need More Help?

See the full guide: `STORAGE_SETUP_GUIDE.md`

