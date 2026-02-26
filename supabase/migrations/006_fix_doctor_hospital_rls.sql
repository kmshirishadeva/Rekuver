-- Fix Doctor and Hospital RLS Policies
-- This migration updates RLS policies to allow creation during signup

-- Fix Doctor table RLS policies
DROP POLICY IF EXISTS "Doctors can view own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can update own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can insert own data" ON doctor;
DROP POLICY IF EXISTS "Public read access for doctors" ON doctor;

-- Create new doctor policies that allow signup
CREATE POLICY "Doctors can view own data" ON doctor FOR SELECT USING (auth.uid() = doc_id);
CREATE POLICY "Doctors can update own data" ON doctor FOR UPDATE USING (auth.uid() = doc_id);
CREATE POLICY "Doctors can insert own data" ON doctor FOR INSERT WITH CHECK (
  auth.uid() = doc_id OR 
  (auth.uid() IS NULL AND doc_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
);

-- Public read access for doctors
CREATE POLICY "Public read access for doctors" ON doctor FOR SELECT USING (true);

-- Fix Hospital table RLS policies
DROP POLICY IF EXISTS "Hospitals can view own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can update own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can insert own data" ON hospital;
DROP POLICY IF EXISTS "Public read access for hospitals" ON hospital;

-- Create new hospital policies that allow signup
CREATE POLICY "Hospitals can view own data" ON hospital FOR SELECT USING (auth.uid() = hos_id);
CREATE POLICY "Hospitals can update own data" ON hospital FOR UPDATE USING (auth.uid() = hos_id);
CREATE POLICY "Hospitals can insert own data" ON hospital FOR INSERT WITH CHECK (
  auth.uid() = hos_id OR 
  (auth.uid() IS NULL AND hos_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
);

-- Public read access for hospitals
CREATE POLICY "Public read access for hospitals" ON hospital FOR SELECT USING (true);
