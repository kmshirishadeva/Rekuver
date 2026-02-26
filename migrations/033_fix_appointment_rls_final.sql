-- Final fix for appointment RLS policies
-- This ensures appointments can be created via the API

-- Step 1: Drop ALL existing policies on appointment table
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
        RAISE NOTICE 'Dropped policy: %', r.policyname;
    END LOOP;
END $$;

-- Step 2: Ensure RLS is enabled
ALTER TABLE appointment ENABLE ROW LEVEL SECURITY;

-- Step 3: Create permissive INSERT policy (allows all inserts)
-- This is needed because appointments are created by the API
CREATE POLICY "Allow all appointment inserts" 
ON appointment 
FOR INSERT 
WITH CHECK (true);

-- Step 4: Create SELECT policy (patients can view their own appointments)
CREATE POLICY "Patients can view own appointments" 
ON appointment 
FOR SELECT 
USING (auth.uid()::text = pid::text);

-- Step 5: Create UPDATE policy (patients can update their own appointments)
CREATE POLICY "Patients can update own appointments" 
ON appointment 
FOR UPDATE 
USING (auth.uid()::text = pid::text)
WITH CHECK (auth.uid()::text = pid::text);

-- Note: If you're still getting RLS errors, it means the service role key is not being used.
-- Check your .env.local file and ensure SUPABASE_SERVICE_ROLE_KEY is set.
-- Service role key bypasses RLS completely, so if it's set correctly, these policies won't matter.

