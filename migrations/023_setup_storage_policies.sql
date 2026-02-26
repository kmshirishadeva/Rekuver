-- Migration: Set up Storage policies for patient-documents bucket
-- ⚠️ IMPORTANT: This SQL cannot be run directly!
-- Storage policies must be created via Supabase Dashboard UI or Management API
-- Regular SQL users don't have owner privileges on storage.objects table
-- 
-- See STORAGE_POLICIES_SETUP.md for instructions on creating policies via Dashboard
--
-- This file is kept for reference only. Policies need to be created manually:
-- 1. Go to Supabase Dashboard → Storage → patient-documents → Policies
-- 2. Create 3 policies: INSERT, SELECT, DELETE
-- 3. Use policy definition: (bucket_id = 'patient-documents'::text)
--
-- For more secure user-specific policies, use:
-- (bucket_id = 'patient-documents'::text) 
-- AND ((auth.uid())::text = (storage.foldername(name))[1])

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Patients can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can read their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can delete their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can upload to patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can read from patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can delete from patient-documents" ON storage.objects;

-- Policy for patients to upload their own documents
-- This policy allows INSERT when the user is authenticated and the folder path starts with their user ID
CREATE POLICY "Patients can upload their own documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'patient-documents'::text 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- Policy for patients to read their own documents
CREATE POLICY "Patients can read their own documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'patient-documents'::text 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- Policy for patients to delete their own documents
CREATE POLICY "Patients can delete their own documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'patient-documents'::text 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

