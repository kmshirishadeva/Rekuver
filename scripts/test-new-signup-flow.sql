-- Test the new signup flow that avoids foreign key constraint issues
-- Run this in Supabase SQL Editor to test

-- Step 1: Create doctor record without regno (like signup does)
INSERT INTO doctor (
    full_name,
    email,
    phone_number,
    password,
    role,
    activestatus,
    verified
) VALUES (
    'Test Doctor',
    'test@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Check the record was created
SELECT doc_id, full_name, regno, email, phone_number, role, activestatus, verified
FROM doctor 
WHERE email = 'test@example.com';

-- Step 2: Create professional profile (like onboarding does)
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

-- Step 3: Update doctor record with regno (like onboarding does)
UPDATE doctor 
SET regno = 'TEST123'
WHERE email = 'test@example.com';

-- Check final result
SELECT d.doc_id, d.full_name, d.regno, d.email, d.phone_number, d.role, d.activestatus, d.verified,
       p.specialization, p.experience, p.education
FROM doctor d
LEFT JOIN professional_profile p ON d.regno = p.regno
WHERE d.email = 'test@example.com';

-- Clean up test records
DELETE FROM doctor WHERE email = 'test@example.com';
DELETE FROM professional_profile WHERE regno = 'TEST123';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'New Signup Flow Test Completed Successfully!';
    RAISE NOTICE 'The signup and onboarding flow should now work.';
    RAISE NOTICE '=====================================================';
END $$;
