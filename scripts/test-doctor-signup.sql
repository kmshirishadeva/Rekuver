-- Test script to verify doctor table structure matches signup expectations
-- Run this in Supabase SQL Editor to test

-- First, create a professional profile record (required for foreign key)
INSERT INTO professional_profile (
    regno,
    specialization,
    experience,
    education,
    professionalbio
) VALUES (
    'TEST123',
    'General Medicine',
    5,
    'MD from Test University',
    'Test professional bio'
);

-- Test inserting a doctor record with the exact fields the signup page uses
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
    'Test Doctor',
    'TEST123',
    'test@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Check if the record was created successfully
SELECT doc_id, full_name, regno, email, phone_number, role, activestatus, verified, created_at
FROM doctor 
WHERE email = 'test@example.com';

-- Clean up test records
DELETE FROM doctor WHERE email = 'test@example.com';
DELETE FROM professional_profile WHERE regno = 'TEST123';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Table Test Completed Successfully!';
    RAISE NOTICE 'The signup page should now work with your database.';
    RAISE NOTICE '=====================================================';
END $$;
