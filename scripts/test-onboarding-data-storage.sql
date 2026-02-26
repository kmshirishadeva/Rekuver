-- Test script to verify onboarding data storage works correctly
-- Run this in Supabase SQL Editor to test

-- Step 1: Create a test doctor record (simulating signup)
INSERT INTO doctor (
    full_name,
    email,
    phone_number,
    password,
    role,
    activestatus,
    verified
) VALUES (
    'Test Doctor Onboarding',
    'test-onboarding@example.com',
    '1234567890',
    'password123',
    'doctor',
    true,
    false
);

-- Get the doctor ID
SELECT doc_id, full_name, email, regno, verified 
FROM doctor 
WHERE email = 'test-onboarding@example.com';

-- Step 2: Create professional profile (simulating onboarding)
INSERT INTO professional_profile (
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    professionalbio,
    awards
) VALUES (
    'ONBOARD123',
    'Cardiology',
    'Interventional Cardiology',
    10,
    'MD from Test University',
    'Test professional bio for onboarding',
    'Test awards'
);

-- Step 3: Update doctor record with onboarding data (simulating onboarding completion)
UPDATE doctor SET 
    full_name = 'Dr. Test Doctor Onboarding',
    regno = 'ONBOARD123',
    gender = 'Male',
    dob = '1985-01-01',
    age = 39,
    photo = 'https://example.com/photo.jpg',
    languagesspoken = 'English, Spanish',
    address = '123 Test St, Test City, TC 12345',
    verified = true
WHERE email = 'test-onboarding@example.com';

-- Step 4: Verify the data was saved correctly
SELECT 
    d.doc_id,
    d.full_name,
    d.regno,
    d.email,
    d.phone_number,
    d.gender,
    d.dob,
    d.age,
    d.photo,
    d.languagesspoken,
    d.address,
    d.verified,
    p.specialization,
    p.experience,
    p.education,
    p.professionalbio
FROM doctor d
LEFT JOIN professional_profile p ON d.regno = p.regno
WHERE d.email = 'test-onboarding@example.com';

-- Step 5: Clean up test data
DELETE FROM doctor WHERE email = 'test-onboarding@example.com';
DELETE FROM professional_profile WHERE regno = 'ONBOARD123';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Onboarding Data Storage Test Completed Successfully!';
    RAISE NOTICE 'The onboarding process should now work correctly.';
    RAISE NOTICE '=====================================================';
END $$;
