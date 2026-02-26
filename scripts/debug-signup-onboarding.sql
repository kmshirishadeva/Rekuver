-- Comprehensive Debug Script for Doctor Signup and Onboarding
-- Run this in Supabase SQL Editor to debug issues

-- Step 1: Check current doctor table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'doctor' 
ORDER BY ordinal_position;

-- Step 2: Check professional_profile table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'professional_profile' 
ORDER BY ordinal_position;

-- Step 3: Check foreign key constraints
SELECT 
    tc.constraint_name, 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name IN ('doctor', 'professional_profile');

-- Step 4: Check existing data
SELECT 'DOCTOR TABLE DATA:' as info;
SELECT doc_id, full_name, regno, email, phone_number, verified, created_at
FROM doctor 
ORDER BY created_at DESC 
LIMIT 5;

SELECT 'PROFESSIONAL_PROFILE TABLE DATA:' as info;
SELECT regno, specialization, experience, education, created_at
FROM professional_profile 
ORDER BY created_at DESC 
LIMIT 5;

-- Step 5: Test insert operations step by step
-- First, try to insert a professional profile
INSERT INTO professional_profile (
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    professionalbio,
    awards
) VALUES (
    'DEBUG123',
    'General Medicine',
    '',
    0,
    'MD',
    'Debug test profile',
    ''
);

-- Check if it was inserted
SELECT 'PROFESSIONAL_PROFILE INSERT TEST:' as info;
SELECT * FROM professional_profile WHERE regno = 'DEBUG123';

-- Now try to insert doctor record with regno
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
    'Debug Test Doctor',
    'DEBUG123',
    'debug-test@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Check if doctor was inserted
SELECT 'DOCTOR INSERT TEST:' as info;
SELECT doc_id, full_name, regno, email, phone_number, verified
FROM doctor 
WHERE email = 'debug-test@example.com';

-- Step 6: Test update operations
UPDATE doctor SET 
    full_name = 'Dr. Debug Test Doctor Updated',
    gender = 'Male',
    dob = '1985-01-01',
    age = 39,
    address = '123 Debug St, Debug City',
    verified = true
WHERE email = 'debug-test@example.com';

-- Check if update worked
SELECT 'DOCTOR UPDATE TEST:' as info;
SELECT doc_id, full_name, regno, email, gender, dob, age, address, verified
FROM doctor 
WHERE email = 'debug-test@example.com';

-- Step 7: Clean up test data
DELETE FROM doctor WHERE email = 'debug-test@example.com';
DELETE FROM professional_profile WHERE regno = 'DEBUG123';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Debug Script Completed - Check Results Above';
    RAISE NOTICE 'If any step failed, that indicates the issue.';
    RAISE NOTICE '=====================================================';
END $$;
