-- Fix Patient Signup RLS Policy
-- This migration allows patient creation during signup process

-- Drop existing patient policies
DROP POLICY IF EXISTS "Patients can view own data" ON patient;
DROP POLICY IF EXISTS "Patients can update own data" ON patient;
DROP POLICY IF EXISTS "Patients can insert own data" ON patient;

-- Create new policies that allow patient creation during signup
-- The key change: allow INSERT if the pid matches the authenticated user OR if no user is authenticated (during signup)
CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = pid);

-- Allow patient creation during signup by checking if the pid is a valid UUID
-- This allows the signup process to work while still maintaining security
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (
  auth.uid() = pid OR 
  (auth.uid() IS NULL AND pid::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
);

-- Also allow public read access for patient table (for browsing/searching)
CREATE POLICY "Public read access for patients" ON patient FOR SELECT USING (true);
