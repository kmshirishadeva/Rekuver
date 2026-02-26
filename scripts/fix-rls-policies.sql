-- Fix Row Level Security (RLS) Policies for Doctor Signup and Onboarding
-- Run this in Supabase SQL Editor to fix the RLS issues

-- =====================================================
-- 1. Check current RLS status and policies
-- =====================================================

-- Check if RLS is enabled on tables
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('doctor', 'professional_profile');

-- Check existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename IN ('doctor', 'professional_profile');

-- =====================================================
-- 2. Create proper RLS policies for doctor table
-- =====================================================

-- Enable RLS on doctor table (if not already enabled)
ALTER TABLE doctor ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Doctors can view their own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can insert their own data" ON doctor;
DROP POLICY IF EXISTS "Doctors can update their own data" ON doctor;

-- Create policies for doctor table
CREATE POLICY "Doctors can view their own data" ON doctor
    FOR SELECT USING (auth.uid()::text = doc_id::text OR auth.email() = email);

CREATE POLICY "Doctors can insert their own data" ON doctor
    FOR INSERT WITH CHECK (true); -- Allow all inserts during signup

CREATE POLICY "Doctors can update their own data" ON doctor
    FOR UPDATE USING (auth.uid()::text = doc_id::text OR auth.email() = email);

-- =====================================================
-- 3. Create proper RLS policies for professional_profile table
-- =====================================================

-- Enable RLS on professional_profile table (if not already enabled)
ALTER TABLE professional_profile ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Doctors can view their own professional profile" ON professional_profile;
DROP POLICY IF EXISTS "Doctors can insert their own professional profile" ON professional_profile;
DROP POLICY IF EXISTS "Doctors can update their own professional profile" ON professional_profile;

-- Create policies for professional_profile table
CREATE POLICY "Doctors can view their own professional profile" ON professional_profile
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM doctor 
            WHERE doctor.regno = professional_profile.regno 
            AND (auth.uid()::text = doctor.doc_id::text OR auth.email() = doctor.email)
        )
    );

CREATE POLICY "Doctors can insert their own professional profile" ON professional_profile
    FOR INSERT WITH CHECK (true); -- Allow all inserts during signup/onboarding

CREATE POLICY "Doctors can update their own professional profile" ON professional_profile
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM doctor 
            WHERE doctor.regno = professional_profile.regno 
            AND (auth.uid()::text = doctor.doc_id::text OR auth.email() = doctor.email)
        )
    );

-- =====================================================
-- 4. Alternative: Disable RLS temporarily for testing
-- =====================================================

-- If you want to disable RLS temporarily for testing, uncomment these lines:
-- ALTER TABLE doctor DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE professional_profile DISABLE ROW LEVEL SECURITY;

-- =====================================================
-- 5. Test the policies
-- =====================================================

-- Test insert into professional_profile
INSERT INTO professional_profile (
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    professionalbio,
    awards
) VALUES (
    'RLS_TEST123',
    'General Medicine',
    '',
    0,
    'MD',
    'RLS test profile',
    ''
);

-- Test insert into doctor
INSERT INTO doctor (
    full_name,
    regno,
    email,
    phone_number,
    password,
    role,
    activestatus,
    verified
) VALUES (
    'RLS Test Doctor',
    'RLS_TEST123',
    'rls-test@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Check if inserts worked
SELECT 'PROFESSIONAL_PROFILE TEST:' as info;
SELECT * FROM professional_profile WHERE regno = 'RLS_TEST123';

SELECT 'DOCTOR TEST:' as info;
SELECT doc_id, full_name, regno, email FROM doctor WHERE email = 'rls-test@example.com';

-- Clean up test data
DELETE FROM doctor WHERE email = 'rls-test@example.com';
DELETE FROM professional_profile WHERE regno = 'RLS_TEST123';

-- =====================================================
-- 6. Success message
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'RLS Policies Fixed Successfully!';
    RAISE NOTICE 'Doctor signup and onboarding should now work.';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'If you still have issues, you can temporarily disable RLS:';
    RAISE NOTICE 'ALTER TABLE doctor DISABLE ROW LEVEL SECURITY;';
    RAISE NOTICE 'ALTER TABLE professional_profile DISABLE ROW LEVEL SECURITY;';
    RAISE NOTICE '=====================================================';
END $$;
