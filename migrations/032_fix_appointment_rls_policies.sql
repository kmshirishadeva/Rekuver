-- Fix RLS policies for appointment table to allow inserts during booking
-- This allows patients to create appointments when booking

-- Drop ALL existing policies on appointment table to avoid conflicts
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'appointment'
    ) LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON appointment', r.policyname);
    END LOOP;
END $$;

-- Re-enable RLS (in case it was disabled)
ALTER TABLE appointment ENABLE ROW LEVEL SECURITY;

-- Optional: Temporarily disable RLS for testing (uncomment if policies don't work)
-- ALTER TABLE appointment DISABLE ROW LEVEL SECURITY;

-- Patients can view their own appointments
-- Use lowercase pid (standardized column name)
CREATE POLICY "Patients can view own appointments" 
ON appointment 
FOR SELECT 
USING (auth.uid()::text = pid::text);

-- Allow ALL inserts (for appointment booking via API)
-- This is permissive because appointments are created by the system/API
-- Service role key bypasses RLS, but this policy allows authenticated users as well
-- Using permissive policy to allow all inserts (applies to all roles by default)
CREATE POLICY "Allow appointment inserts" 
ON appointment 
FOR INSERT 
WITH CHECK (true);

-- Patients can update their own appointments
-- Use lowercase pid (standardized column name)
CREATE POLICY "Patients can update own appointments" 
ON appointment 
FOR UPDATE 
USING (auth.uid()::text = pid::text)
WITH CHECK (auth.uid()::text = pid::text);

-- Note: Service role key should bypass RLS, but these policies provide fallback
-- Make sure your API uses SUPABASE_SERVICE_ROLE_KEY for admin operations
-- If you're still getting RLS errors, check that SUPABASE_SERVICE_ROLE_KEY is set in .env.local

