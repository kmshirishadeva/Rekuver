-- Script to set up Storage policies for all buckets
-- ⚠️ IMPORTANT: This SQL cannot be run directly!
-- Storage policies must be created via Supabase Dashboard UI
-- Regular SQL users don't have owner privileges on storage.objects table
--
-- See STORAGE_POLICIES_SETUP.md for step-by-step Dashboard instructions
--
-- To create policies:
-- 1. Go to Supabase Dashboard → Storage → patient-documents → Policies
-- 2. Click "New Policy" → "For full customization"
-- 3. Use the policy definitions below
--
-- DO NOT RUN THIS SQL - It will fail with permission error!

-- ============================================
-- Enable RLS on storage.objects
-- ============================================
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Policies for patient-documents bucket
-- ============================================

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Patients can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can read their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can delete their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can upload to patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can read from patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Patients can delete from patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload to patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can read from patient-documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete from patient-documents" ON storage.objects;

-- Policy for patients to upload their own documents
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

-- ============================================
-- Alternative simpler policy (if above doesn't work)
-- ============================================
-- This allows all authenticated users to upload to patient-documents
-- Remove the folder check if you want less restrictive access

-- CREATE POLICY "Authenticated users can upload to patient-documents"
-- ON storage.objects
-- FOR INSERT
-- TO authenticated
-- WITH CHECK (bucket_id = 'patient-documents'::text);

-- CREATE POLICY "Authenticated users can read from patient-documents"
-- ON storage.objects
-- FOR SELECT
-- TO authenticated
-- USING (bucket_id = 'patient-documents'::text);

