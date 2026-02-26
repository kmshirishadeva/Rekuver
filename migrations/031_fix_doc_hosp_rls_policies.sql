-- Fix RLS policies for doc_hosp table to allow inserts during appointment booking
-- This allows the system to create doctor-hospital relationships when booking appointments

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read access for doc_hosp" ON doc_hosp;
DROP POLICY IF EXISTS "Allow doc_hosp inserts" ON doc_hosp;
DROP POLICY IF EXISTS "Allow authenticated doc_hosp inserts" ON doc_hosp;

-- Re-enable RLS (in case it was disabled)
ALTER TABLE doc_hosp ENABLE ROW LEVEL SECURITY;

-- Public read access (for browsing doctor-hospital relationships)
CREATE POLICY "Public read access for doc_hosp" 
ON doc_hosp 
FOR SELECT 
USING (true);

-- Allow inserts for appointment booking
-- This allows the system to create doctor-hospital relationships when booking appointments
-- Service role key bypasses RLS, but this policy allows authenticated users as well
CREATE POLICY "Allow authenticated doc_hosp inserts" 
ON doc_hosp 
FOR INSERT 
WITH CHECK (true);

-- Allow updates for authenticated users (in case relationships need to be updated)
CREATE POLICY "Allow authenticated doc_hosp updates" 
ON doc_hosp 
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Note: Service role key should bypass RLS, but these policies provide fallback
-- Make sure your API uses SUPABASE_SERVICE_ROLE_KEY for admin operations

