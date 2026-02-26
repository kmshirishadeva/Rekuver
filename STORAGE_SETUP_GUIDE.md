# Supabase Storage Setup Guide

This guide will help you set up all required Supabase Storage buckets for the Rekuver application.

## Quick Setup (Automated)

### Option 1: Using the Setup Script

1. Make sure you have your Supabase credentials in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

2. Run the setup script:
   ```bash
   npm run setup:storage
   ```

   Or directly:
   ```bash
   node scripts/setup-storage-buckets.js
   ```

## Manual Setup (Via Supabase Dashboard)

If you prefer to set up buckets manually or the script doesn't work, follow these steps:

### Step 1: Access Supabase Dashboard

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your project
3. Navigate to **Storage** in the left sidebar

### Step 2: Create Required Buckets

Create the following buckets:

#### 1. `patient-documents` (Private)
- **Name**: `patient-documents`
- **Public**: ❌ No (Private)
- **Purpose**: Patient documents including prescriptions, lab reports, and medical records
- **File Size Limit**: 5MB
- **Allowed Types**: PDF, JPG, PNG, JPEG

#### 2. `doctor-photos` (Public)
- **Name**: `doctor-photos`
- **Public**: ✅ Yes (Public)
- **Purpose**: Doctor profile photos
- **File Size Limit**: 2MB
- **Allowed Types**: JPG, PNG, JPEG

#### 3. `doctor-documents` (Private)
- **Name**: `doctor-documents`
- **Public**: ❌ No (Private)
- **Purpose**: Doctor documents including certificates, registration documents, and qualifications
- **File Size Limit**: 10MB
- **Allowed Types**: PDF, JPG, PNG, JPEG

#### 4. `lab-reports` (Private)
- **Name**: `lab-reports`
- **Public**: ❌ No (Private)
- **Purpose**: Lab test reports and results
- **File Size Limit**: 10MB
- **Allowed Types**: PDF, JPG, PNG, JPEG

### Step 3: Set Up Storage Policies (RLS)

For private buckets, you need to set up Row Level Security (RLS) policies:

#### For `patient-documents` bucket:

1. Go to Storage → `patient-documents` → Policies
2. Create a policy for patients to upload their own documents:
   ```sql
   -- Policy name: Patients can upload their own documents
   -- Operation: INSERT
   (bucket_id = 'patient-documents'::text) 
   AND ((auth.uid())::text = (storage.foldername(name))[1])
   ```

3. Create a policy for patients to read their own documents:
   ```sql
   -- Policy name: Patients can read their own documents
   -- Operation: SELECT
   (bucket_id = 'patient-documents'::text) 
   AND ((auth.uid())::text = (storage.foldername(name))[1])
   ```

#### For `doctor-documents` bucket:

1. Go to Storage → `doctor-documents` → Policies
2. Create a policy for doctors to upload their own documents:
   ```sql
   -- Policy name: Doctors can upload their own documents
   -- Operation: INSERT
   (bucket_id = 'doctor-documents'::text) 
   AND ((auth.uid())::text = (storage.foldername(name))[1])
   ```

3. Create a policy for doctors to read their own documents:
   ```sql
   -- Policy name: Doctors can read their own documents
   -- Operation: SELECT
   (bucket_id = 'doctor-documents'::text) 
   AND ((auth.uid())::text = (storage.foldername(name))[1])
   ```

#### For `lab-reports` bucket:

1. Go to Storage → `lab-reports` → Policies
2. Create a policy for patients to read their own reports:
   ```sql
   -- Policy name: Patients can read their own lab reports
   -- Operation: SELECT
   (bucket_id = 'lab-reports'::text) 
   AND ((auth.uid())::text = (storage.foldername(name))[1])
   ```

**Note**: Public buckets (`doctor-photos`) don't need RLS policies as they're accessible to everyone.

## Verification

After setting up the buckets, you can verify they exist by:

1. Going to Storage in Supabase Dashboard
2. You should see all 4 buckets listed
3. Try uploading a test file to ensure permissions are correct

## Troubleshooting

### Error: "Bucket not found"

**Solution**: Make sure you've created the bucket in Supabase Dashboard. The bucket name must match exactly (case-sensitive).

### Error: "Permission denied"

**Solution**: Check your Storage policies. Make sure RLS policies are set up correctly for private buckets.

### Error: "File size exceeds limit"

**Solution**: Increase the file size limit in the bucket settings or use a smaller file.

### Error: "File type not allowed"

**Solution**: Check the allowed file types in the bucket settings. Make sure you're uploading supported formats (PDF, JPG, PNG, JPEG).

## Using the File Upload Utility

The application uses a centralized file upload utility located at `lib/file-upload.ts`. This provides:

- ✅ Automatic bucket existence checking
- ✅ File size validation
- ✅ File type validation
- ✅ Helpful error messages
- ✅ Automatic retry with unique paths if file exists

Example usage:

```typescript
import { uploadFile } from '@/lib/file-upload'

const result = await uploadFile({
  bucket: 'patient-documents',
  path: 'lab-prescriptions/patient-id/file.pdf',
  file: fileObject,
  maxSizeMB: 5,
  allowedTypes: ['application/pdf', 'image/jpeg', 'image/png']
})

if (result.success) {
  console.log('File uploaded:', result.url)
} else {
  console.error('Upload failed:', result.error)
}
```

## Need Help?

If you encounter any issues:
1. Check the Supabase Dashboard for bucket existence
2. Verify your environment variables are set correctly
3. Check the browser console for detailed error messages
4. Review the Storage policies in Supabase Dashboard

