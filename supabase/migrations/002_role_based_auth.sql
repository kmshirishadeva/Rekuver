-- Role-Based Authentication Migration
-- This migration updates the database schema to support role-based authentication

-- Update patient table with new fields
ALTER TABLE patient 
ADD COLUMN IF NOT EXISTS email TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS age INTEGER,
ADD COLUMN IF NOT EXISTS gender TEXT;

-- Update doctor table with new fields
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS email TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS experience_years INTEGER,
ADD COLUMN IF NOT EXISTS hospital_affiliation TEXT;

-- Update hospital table with new fields
ALTER TABLE hospital 
ADD COLUMN IF NOT EXISTS email TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS registration_number TEXT UNIQUE;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_patient_email ON patient(email);
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_hospital_email ON hospital(email);
CREATE INDEX IF NOT EXISTS idx_doctor_specialization ON doctor(specialization);
CREATE INDEX IF NOT EXISTS idx_hospital_city ON hospital(city);

-- Update RLS policies for new fields
-- Patient policies
DROP POLICY IF EXISTS "Patients can view own data" ON patient;
DROP POLICY IF EXISTS "Patients can update own data" ON patient;
DROP POLICY IF EXISTS "Patients can insert own data" ON patient;

CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = pid);
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (auth.uid() = pid);

-- Doctor policies
ALTER TABLE doctor ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Doctors can view own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can update own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can insert own data" ON doctor;

CREATE POLICY "Doctors can view own data" ON doctor FOR SELECT USING (auth.uid() = Doc_id);
CREATE POLICY "Doctors can update own data" ON doctor FOR UPDATE USING (auth.uid() = Doc_id);
CREATE POLICY "Doctors can insert own data" ON doctor FOR INSERT WITH CHECK (auth.uid() = Doc_id);

-- Hospital policies
ALTER TABLE hospital ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Hospitals can view own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can update own data" ON hospital;
DROP POLICY IF EXISTS "Hospitals can insert own data" ON hospital;

CREATE POLICY "Hospitals can view own data" ON hospital FOR SELECT USING (auth.uid() = Hos_id);
CREATE POLICY "Hospitals can update own data" ON hospital FOR UPDATE USING (auth.uid() = Hos_id);
CREATE POLICY "Hospitals can insert own data" ON hospital FOR INSERT WITH CHECK (auth.uid() = Hos_id);

-- Public read access for browsing
DROP POLICY IF EXISTS "Public read access for doctors" ON doctor;
DROP POLICY IF EXISTS "Public read access for hospitals" ON hospital;

CREATE POLICY "Public read access for doctors" ON doctor FOR SELECT USING (true);
CREATE POLICY "Public read access for hospitals" ON hospital FOR SELECT USING (true);
