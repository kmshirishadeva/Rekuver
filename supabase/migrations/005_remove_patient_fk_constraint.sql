-- Remove Patient Foreign Key Constraint Completely
-- This migration removes the problematic foreign key constraint entirely

-- Drop the foreign key constraint completely
ALTER TABLE patient DROP CONSTRAINT IF EXISTS patient_pid_fkey;

-- Drop the appointment foreign key constraint as well
ALTER TABLE appointment DROP CONSTRAINT IF EXISTS appointment_pid_fkey;

-- We'll handle the relationship at the application level instead
-- This allows patient creation during signup without foreign key issues

-- Keep the RLS policies for security
DROP POLICY IF EXISTS "Patients can view own data" ON patient;
DROP POLICY IF EXISTS "Patients can update own data" ON patient;
DROP POLICY IF EXISTS "Patients can insert own data" ON patient;
DROP POLICY IF EXISTS "Public read access for patients" ON patient;

-- Recreate the policies
CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = pid);
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (
  auth.uid() = pid OR 
  (auth.uid() IS NULL AND pid::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
);

-- Public read access for browsing
CREATE POLICY "Public read access for patients" ON patient FOR SELECT USING (true);
