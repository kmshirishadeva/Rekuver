-- Quick Fix: Disable RLS for Doctor Tables (Temporary)
-- Run this in Supabase SQL Editor to quickly fix the RLS issue

-- Disable RLS on both tables to allow signup and onboarding to work
ALTER TABLE doctor DISABLE ROW LEVEL SECURITY;
ALTER TABLE professional_profile DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('doctor', 'professional_profile');

-- Test insert operations
INSERT INTO professional_profile (
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    professionalbio,
    awards
) VALUES (
    'QUICK_TEST123',
    'General Medicine',
    '',
    0,
    'MD',
    'Quick test profile',
    ''
);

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
    'Quick Test Doctor',
    'QUICK_TEST123',
    'quick-test@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Verify inserts worked
SELECT 'PROFESSIONAL_PROFILE:' as info;
SELECT * FROM professional_profile WHERE regno = 'QUICK_TEST123';

SELECT 'DOCTOR:' as info;
SELECT doc_id, full_name, regno, email FROM doctor WHERE email = 'quick-test@example.com';

-- Clean up test data
DELETE FROM doctor WHERE email = 'quick-test@example.com';
DELETE FROM professional_profile WHERE regno = 'QUICK_TEST123';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'RLS Disabled Successfully!';
    RAISE NOTICE 'Doctor signup and onboarding should now work.';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'IMPORTANT: This disables security temporarily.';
    RAISE NOTICE 'For production, use proper RLS policies instead.';
    RAISE NOTICE 'See scripts/fix-rls-policies.sql for proper policies.';
    RAISE NOTICE '=====================================================';
END $$;
