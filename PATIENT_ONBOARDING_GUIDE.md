# Patient Onboarding Implementation Guide

## Overview
This document outlines the patient onboarding system implementation for the Rekuver app.

## Database Schema
The migration file `017_patient_onboarding_schema.sql` has been created with the following tables:
- `patient` (main patient table with personal info)
- `patient_medical_info` (medical history, conditions, lifestyle)
- `patient_family_history` (family medical history)
- `patient_surgeries` (previous surgeries)
- `patient_medical_reports` (uploaded medical reports)
- `patient_insurance` (insurance information)

## Implementation Status

### ✅ Completed
1. **Database Migration** (`migrations/017_patient_onboarding_schema.sql`)
   - All necessary tables created
   - Indexes and foreign keys set up
   - Triggers for auto-updating timestamps

2. **Main Onboarding Page** (`app/(main)/patient/onboarding/page.tsx`)
   - Multi-step form structure
   - Progress tracking
   - Auto-save to localStorage
   - Tab navigation

3. **API Layer** (`lib/patient-onboarding-api.ts`)
   - Complete data submission function
   - File upload handling
   - Database record creation

### 🚧 In Progress
**Step Components** - Need to be created based on the reference design:
- `components/StepOne.tsx` - Identity & Contact
- `components/StepTwo.tsx` - Medical Information  
- `components/StepThree.tsx` - Surgeries & Reports
- `components/StepFour.tsx` - Insurance & Financial
- `components/StepFive.tsx` - Surgery Details
- `components/StepSeven.tsx` - Recovery & Follow-Up
- `components/StepEight.tsx` - KYC & Documents
- `components/StepNine.tsx` - Verification
- `components/StepTen.tsx` - Final Review

## Reference Files
The complete UI implementation is in:
`c:/Users/ShirishaDeva/Downloads/Patient Onboarding Flow Design/`

Each step component from the reference should be:
1. Copied to `rekuver-app/app/(main)/patient/onboarding/components/`
2. Updated to use shadcn/ui components already in the project
3. Import paths changed from relative to absolute imports

## Next Steps

### 1. Create Step Components
Use the reference files as templates:
- Copy each `StepX.tsx` from the reference folder
- Update imports to use `@/components/ui/*`
- Ensure consistent styling with the app

### 2. Run the Migration
```bash
cd rekuver-app
node scripts/run-clean-migration-supabase.js 017_patient_onboarding_schema.sql
```

### 3. Create Storage Bucket
Create a Supabase storage bucket for patient photos:
- Bucket name: `patient-photos`
- Public bucket: Yes

### 4. Test the Flow
1. Navigate to `/patient/onboarding`
2. Fill out each step
3. Submit the form
4. Verify data is saved correctly

## Data Flow
1. **Form Data Collection**: Each step collects specific data fields
2. **Local Storage**: Auto-saved every 30 seconds
3. **Submission**: On final step, all data is submitted via API
4. **Database**: Records created in all related tables
5. **File Uploads**: Profile photos and documents uploaded to Supabase storage

## Important Notes
- The existing `patient` table will be enhanced with new columns
- All step components should use the same UI components already in the project
- The form validation should be added using Zod schemas
- File uploads use the existing FileUpload component pattern

