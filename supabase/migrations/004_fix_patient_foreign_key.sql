-- Fix Patient Foreign Key Constraint
-- This migration removes the foreign key constraint that's causing signup issues

-- First, drop the foreign key constraint
ALTER TABLE patient DROP CONSTRAINT IF EXISTS patient_pid_fkey;

-- Also drop the foreign key constraint from appointment table that references patient
ALTER TABLE appointment DROP CONSTRAINT IF EXISTS appointment_pid_fkey;

-- Re-add the foreign key constraint, but make it deferrable so it can be checked at transaction end
-- This allows the patient record to be created even if the auth user isn't fully committed yet
ALTER TABLE patient ADD CONSTRAINT patient_pid_fkey 
    FOREIGN KEY (pid) REFERENCES auth.users(id) ON DELETE CASCADE 
    DEFERRABLE INITIALLY DEFERRED;

-- Re-add the appointment foreign key constraint (if the column exists)
-- Note: Check if appointment table has pid column, if not skip this
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'appointment' AND column_name = 'pid') THEN
        ALTER TABLE appointment ADD CONSTRAINT appointment_pid_fkey 
            FOREIGN KEY (pid) REFERENCES patient(pid) ON DELETE CASCADE;
    END IF;
END $$;

-- Update any existing RLS policies that reference the old column name
DROP POLICY IF EXISTS "Patients can view own data" ON patient;
DROP POLICY IF EXISTS "Patients can update own data" ON patient;
DROP POLICY IF EXISTS "Patients can insert own data" ON patient;
DROP POLICY IF EXISTS "Public read access for patients" ON patient;

-- Recreate the policies with the correct column name
CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = pid);
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (
  auth.uid() = pid OR 
  (auth.uid() IS NULL AND pid::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
);

-- Keep the public read access policy
CREATE POLICY "Public read access for patients" ON patient FOR SELECT USING (true);
