-- Complete Fix for Signup RLS Issues
-- This migration makes RLS policies more permissive during signup

-- Drop all existing policies
DROP POLICY IF EXISTS "Patients can view own data" ON patient;
DROP POLICY IF EXISTS "Patients can update own data" ON patient;
DROP POLICY IF EXISTS "Patients can insert own data" ON patient;
DROP POLICY IF EXISTS "Public read access for patients" ON patient;

DROP POLICY IF EXISTS "Doctors can view own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can update own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can insert own data" ON doctor;
DROP POLICY IF EXISTS "Public read access for doctors" ON doctor;

DROP POLICY IF EXISTS "Hospitals can view own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can update own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can insert own data" ON hospital;
DROP POLICY IF EXISTS "Public read access for hospitals" ON hospital;

-- Create very permissive policies for signup
-- Patient policies
CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = pid);
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (true); -- Allow all inserts during signup
CREATE POLICY "Public read access for patients" ON patient FOR SELECT USING (true);

-- Doctor policies
CREATE POLICY "Doctors can view own data" ON doctor FOR SELECT USING (auth.uid() = doc_id);
CREATE POLICY "Doctors can update own data" ON doctor FOR UPDATE USING (auth.uid() = doc_id);
CREATE POLICY "Doctors can insert own data" ON doctor FOR INSERT WITH CHECK (true); -- Allow all inserts during signup
CREATE POLICY "Public read access for doctors" ON doctor FOR SELECT USING (true);

-- Hospital policies
CREATE POLICY "Hospitals can view own data" ON hospital FOR SELECT USING (auth.uid() = hos_id);
CREATE POLICY "Hospitals can update own data" ON hospital FOR UPDATE USING (auth.uid() = hos_id);
CREATE POLICY "Hospitals can insert own data" ON hospital FOR INSERT WITH CHECK (true); -- Allow all inserts during signup
CREATE POLICY "Public read access for hospitals" ON hospital FOR SELECT USING (true);
