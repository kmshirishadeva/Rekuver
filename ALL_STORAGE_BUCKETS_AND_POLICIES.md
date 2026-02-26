# Complete Storage Buckets and Policies Setup

This is a comprehensive guide for setting up **ALL** storage buckets and policies needed for the Rekuver application.

## 📦 Required Buckets (5 total)

| Bucket Name | Type | Purpose | File Size Limit |
|------------|------|---------|----------------|
| `patient-documents` | Private | Prescriptions, lab reports, medical records | 5MB |
| `patient-photos` | Public | Patient profile photos (signup/onboarding) | 5MB |
| `doctor-photos` | Public | Doctor profile photos | 2MB |
| `doctor-documents` | Private | Doctor certificates, documents | 10MB |
| `lab-reports` | Private | Lab test reports | 10MB |

## ✅ Step 1: Create All Buckets

Run the setup script:
```bash
npm run setup:storage
```

This will create all 5 buckets automatically.

Or create them manually in Supabase Dashboard → Storage → New bucket

---

## ✅ Step 2: Set Up Storage Policies

**⚠️ IMPORTANT:** Policies must be created via Supabase Dashboard UI, NOT SQL!

### 1. patient-documents (Private)

**Location:** Storage → `patient-documents` → Policies

**Create 3 policies:**

1. **INSERT Policy:**
   - Name: `Patients can upload to patient-documents`
   - Operations: ✅ INSERT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'patient-documents'::text)`

2. **SELECT Policy:**
   - Name: `Patients can read from patient-documents`
   - Operations: ✅ SELECT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'patient-documents'::text)`

3. **DELETE Policy:**
   - Name: `Patients can delete from patient-documents`
   - Operations: ✅ DELETE
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'patient-documents'::text)`

---

### 2. patient-photos (Public)

**Location:** Storage → `patient-photos` → Policies

**Create 1 policy:**

1. **INSERT Policy:**
   - Name: `Patients can upload their photos`
   - Operations: ✅ INSERT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'patient-photos'::text)`

**Note:** SELECT policy not needed (public bucket - anyone can read)

---

### 3. doctor-photos (Public)

**Location:** Storage → `doctor-photos` → Policies

**Create 1 policy:**

1. **INSERT Policy:**
   - Name: `Doctors can upload their photos`
   - Operations: ✅ INSERT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'doctor-photos'::text)`

**Note:** SELECT policy not needed (public bucket - anyone can read)

---

### 4. doctor-documents (Private)

**Location:** Storage → `doctor-documents` → Policies

**Create 3 policies:**

1. **INSERT Policy:**
   - Name: `Doctors can upload their documents`
   - Operations: ✅ INSERT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'doctor-documents'::text)`

2. **SELECT Policy:**
   - Name: `Doctors can read their documents`
   - Operations: ✅ SELECT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'doctor-documents'::text)`

3. **DELETE Policy:**
   - Name: `Doctors can delete their documents`
   - Operations: ✅ DELETE
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'doctor-documents'::text)`

---

### 5. lab-reports (Private)

**Location:** Storage → `lab-reports` → Policies

**Create 2 policies:**

1. **INSERT Policy:**
   - Name: `Labs can upload reports`
   - Operations: ✅ INSERT
   - Roles: `authenticated` (or `service_role` if backend upload)
   - Policy: `(bucket_id = 'lab-reports'::text)`

2. **SELECT Policy:**
   - Name: `Patients can read their lab reports`
   - Operations: ✅ SELECT
   - Roles: `authenticated`
   - Policy: `(bucket_id = 'lab-reports'::text)`

---

## 📋 Complete Policy Checklist

After setup, verify you have:

- [ ] `patient-documents`: 3 policies (INSERT, SELECT, DELETE)
- [ ] `patient-photos`: 1 policy (INSERT)
- [ ] `doctor-photos`: 1 policy (INSERT)
- [ ] `doctor-documents`: 3 policies (INSERT, SELECT, DELETE)
- [ ] `lab-reports`: 2 policies (INSERT, SELECT)

**Total: 10 policies**

---

## 🎯 Where Each Bucket is Used

| Bucket | Used In | File Types |
|--------|---------|------------|
| `patient-documents` | Lab test prescriptions | PDF, JPG, PNG |
| `patient-photos` | Patient signup, onboarding | JPG, PNG |
| `doctor-photos` | Doctor onboarding | JPG, PNG |
| `doctor-documents` | Doctor onboarding | PDF, JPG, PNG |
| `lab-reports` | Lab test results | PDF, JPG, PNG |

---

## ✅ Quick Setup Summary

1. **Create buckets:** Run `npm run setup:storage`
2. **Create policies:** Go to each bucket → Policies → Create policies as listed above
3. **Test uploads:** Try uploading a file in each location
4. **Done!** ✅

---

## 🔒 Security Notes

- **Public buckets** (`patient-photos`, `doctor-photos`): Anyone can view files, but only authenticated users can upload
- **Private buckets** (`patient-documents`, `doctor-documents`, `lab-reports`): Only authenticated users can access
- For production, consider user-specific folder policies for better security

---

## 📖 Detailed Guides

- **Quick setup:** `QUICK_STORAGE_SETUP.md`
- **Complete policies:** `STORAGE_POLICIES_COMPLETE_SETUP.md`
- **Storage guide:** `STORAGE_SETUP_GUIDE.md`

---

## 🎉 All Set!

Once all buckets and policies are created, image uploads will work in:
- ✅ Patient signup (profile photos)
- ✅ Patient onboarding (profile photos)
- ✅ Lab test booking (prescriptions)
- ✅ Doctor onboarding (photos and documents)
- ✅ Any other file uploads in the project

