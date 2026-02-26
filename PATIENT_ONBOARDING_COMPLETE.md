# Patient Onboarding - Complete Setup Summary

## ✅ What's Been Completed

### 1. **Database Schema** 
File: `migrations/017_patient_onboarding_schema.sql`
- Extended `patient` table with new columns (profile photo, blood group, height, weight, BMI, addresses, emergency contact)
- Created `patient_medical_info` table for medical history and conditions
- Created `patient_family_history` table for family medical records
- Created `patient_surgeries` table for previous surgery records
- Created `patient_medical_reports` table for uploaded documents
- Created `patient_insurance` table for insurance information
- All tables have proper indexes, foreign keys, and triggers

### 2. **Main Onboarding Page**
File: `app/(main)/patient/onboarding/page.tsx`
- Multi-step form structure with 9 steps
- Progress bar showing completion percentage
- Tab navigation to jump between steps
- Auto-save to localStorage every 30 seconds
- Data persistence across page refreshes

### 3. **All Step Components Created**
All step components have been copied from the reference design and adapted:
- ✅ `StepOne.tsx` - Identity & Contact
- ✅ `StepTwo.tsx` - Medical Information  
- ✅ `StepThree.tsx` - Surgeries & Reports
- ✅ `StepFour.tsx` - Insurance & Financial
- ✅ `StepFive.tsx` - Surgery Details
- ✅ `StepSeven.tsx` - Recovery & Follow-Up
- ✅ `StepEight.tsx` - KYC & Documents
- ✅ `StepNine.tsx` - Verification
- ✅ `StepTen.tsx` - Final Review

All imports updated to use `@/components/ui/*` paths
All have 'use client' directive
All have proper TypeScript interfaces with goToStep prop

### 4. **API Layer**
File: `lib/patient-onboarding-api.ts`
- `completePatientOnboarding()` function implemented
- Handles file uploads (profile photo)
- Creates records in all related tables
- Proper error handling and logging

## 📋 Next Steps to Complete Setup

### 1. **Run the Database Migration**

```bash
cd rekuver-app
node scripts/run-clean-migration-supabase.js 017_patient_onboarding_schema.sql
```

This will:
- Add new columns to the `patient` table
- Create all the new tables (patient_medical_info, patient_family_history, etc.)
- Set up indexes and foreign keys
- Create triggers for auto-updating timestamps

### 2. **Create Supabase Storage Bucket**

In your Supabase dashboard:
1. Go to Storage
2. Create a new bucket: `patient-photos`
3. Set it as public
4. Configure appropriate policies

Or use this SQL:
```sql
-- Create patient-photos bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('patient-photos', 'patient-photos', true);

-- Set bucket policies
CREATE POLICY "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'patient-photos');

CREATE POLICY "Upload Access" ON storage.objects  
FOR INSERT WITH CHECK (bucket_id = 'patient-photos');

CREATE POLICY "Update Access" ON storage.objects
FOR UPDATE USING (bucket_id = 'patient-photos');
```

### 3. **Test the Onboarding Flow**

1. Navigate to `/patient/onboarding`
2. Fill out all 9 steps
3. Upload files (profile photo, documents, medical reports)
4. Submit the form
5. Verify data is saved in the database

### 4. **Connect to Dashboard**

After successful onboarding:
- Redirect patient to `/patient/dashboard`
- Update patient sidebar with additional menu items if needed
- Show onboarding completion status

## 🎯 Onboarding Steps Overview

1. **Step 1 - Identity & Contact**: Basic personal info, addresses, emergency contact
2. **Step 2 - Medical Information**: Chronic conditions, medications, allergies, lifestyle, family history
3. **Step 3 - Surgeries & Reports**: Previous surgeries, medical report uploads
4. **Step 4 - Insurance & Financial**: Insurance details, policy info, coverage
5. **Step 5 - Surgery Details**: Current surgery plans, preferences, requirements
6. **Step 7 - Recovery & Follow-Up**: Post-surgery care needs, recovery plans
7. **Step 8 - KYC & Documents**: Identity documents, consent forms
8. **Step 9 - Verification**: Review and confirm all information
9. **Step 10 - Final Review**: OTP verification and submission

## 📝 Important Notes

- The form auto-saves every 30 seconds to localStorage
- Users can navigate between steps using tabs
- File uploads are currently base64 encoded for preview
- Final submission will upload files to Supabase storage
- All data is validated before submission
- Database schema supports all the data fields from the UI

## 🔗 Files Reference

- Main Page: `app/(main)/patient/onboarding/page.tsx`
- Step Components: `app/(main)/patient/onboarding/components/`
- API: `lib/patient-onboarding-api.ts`
- Migration: `migrations/017_patient_onboarding_schema.sql`
- Guide: `PATIENT_ONBOARDING_GUIDE.md`

