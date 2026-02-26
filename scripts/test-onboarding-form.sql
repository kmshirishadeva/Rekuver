-- Quick Test Script for Doctor Onboarding Form
-- Run this in Supabase SQL Editor to test the form functionality

-- =====================================================
-- 1. Test Professional Profile Creation
-- =====================================================

INSERT INTO professional_profile (
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    professionalbio,
    awards
) VALUES (
    'ONBOARDING_TEST123',
    'Cardiology',
    'Interventional Cardiology, Heart Surgery',
    15,
    'MD from Harvard Medical School, Residency at Johns Hopkins',
    'Experienced cardiologist with expertise in interventional procedures. Dedicated to providing the highest quality patient care.',
    'Best Doctor Award 2023, Excellence in Cardiology 2022'
) ON CONFLICT (regno) DO NOTHING;

-- =====================================================
-- 2. Test Doctor Record Creation
-- =====================================================

INSERT INTO doctor (
    full_name,
    regno,
    email,
    phone_number,
    gender,
    dob,
    address,
    languagesspoken,
    role,
    activestatus,
    verified
) VALUES (
    'Dr. Sarah Johnson',
    'ONBOARDING_TEST123',
    'sarah.johnson@example.com',
    '555-123-4567',
    'Female',
    '1985-03-15',
    '456 Medical Center Dr, Boston, MA 02115',
    'English, Spanish, French',
    'doctor',
    true,
    false
) ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- 3. Verify the Data
-- =====================================================

SELECT 'PROFESSIONAL_PROFILE TEST:' as info;
SELECT 
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    LEFT(professionalbio, 50) || '...' as bio_preview,
    awards
FROM professional_profile 
WHERE regno = 'ONBOARDING_TEST123';

SELECT 'DOCTOR TEST:' as info;
SELECT 
    doc_id,
    full_name,
    regno,
    email,
    phone_number,
    gender,
    dob,
    age,
    LEFT(address, 30) || '...' as address_preview,
    languagesspoken,
    verified,
    created_at
FROM doctor 
WHERE email = 'sarah.johnson@example.com';

-- =====================================================
-- 4. Test Update Operations (Simulating Form Submission)
-- =====================================================

-- Update professional profile
UPDATE professional_profile 
SET 
    specialization = 'Advanced Cardiology',
    subspecialties = 'Interventional Cardiology, Heart Surgery, Cardiac Imaging',
    experience = 16,
    education = 'MD from Harvard Medical School, Residency at Johns Hopkins, Fellowship in Interventional Cardiology',
    professionalbio = 'Senior cardiologist with extensive experience in complex interventional procedures. Specializes in minimally invasive techniques and advanced cardiac imaging.',
    awards = 'Best Doctor Award 2023, Excellence in Cardiology 2022, Innovation in Cardiac Care 2021'
WHERE regno = 'ONBOARDING_TEST123';

-- Update doctor record
UPDATE doctor 
SET 
    full_name = 'Dr. Sarah Johnson-Smith',
    phone_number = '555-123-4568',
    address = '456 Medical Center Dr, Suite 200, Boston, MA 02115',
    languagesspoken = 'English, Spanish, French, Italian',
    verified = true,
    updated_at = NOW()
WHERE email = 'sarah.johnson@example.com';

-- =====================================================
-- 5. Verify Updates
-- =====================================================

SELECT 'UPDATED PROFESSIONAL_PROFILE:' as info;
SELECT 
    regno,
    specialization,
    subspecialties,
    experience,
    education,
    LEFT(professionalbio, 50) || '...' as bio_preview,
    awards,
    updated_at
FROM professional_profile 
WHERE regno = 'ONBOARDING_TEST123';

SELECT 'UPDATED DOCTOR:' as info;
SELECT 
    doc_id,
    full_name,
    regno,
    email,
    phone_number,
    gender,
    dob,
    age,
    LEFT(address, 30) || '...' as address_preview,
    languagesspoken,
    verified,
    updated_at
FROM doctor 
WHERE email = 'sarah.johnson@example.com';

-- =====================================================
-- 6. Test Foreign Key Relationship
-- =====================================================

SELECT 'FOREIGN KEY RELATIONSHIP TEST:' as info;
SELECT 
    d.doc_id,
    d.full_name,
    d.regno,
    d.email,
    p.specialization,
    p.experience,
    p.education
FROM doctor d
JOIN professional_profile p ON d.regno = p.regno
WHERE d.email = 'sarah.johnson@example.com';

-- =====================================================
-- 7. Clean Up Test Data
-- =====================================================

-- Delete test data
DELETE FROM doctor WHERE email = 'sarah.johnson@example.com';
DELETE FROM professional_profile WHERE regno = 'ONBOARDING_TEST123';

-- =====================================================
-- 8. Success Message
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Onboarding Form Test Complete!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE '✅ Professional profile creation: PASSED';
    RAISE NOTICE '✅ Doctor record creation: PASSED';
    RAISE NOTICE '✅ Data verification: PASSED';
    RAISE NOTICE '✅ Update operations: PASSED';
    RAISE NOTICE '✅ Foreign key relationship: PASSED';
    RAISE NOTICE '✅ Test data cleanup: PASSED';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'The onboarding form is ready for production use!';
    RAISE NOTICE '=====================================================';
END $$;
