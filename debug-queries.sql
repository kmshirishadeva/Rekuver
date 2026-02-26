-- Debug Queries for Rekuver Authentication Issues
-- Run these in Supabase SQL Editor to debug authentication problems

-- 1. Check all auth users
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    last_sign_in_at
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 10;

-- 2. Check all patient records
SELECT 
    Pid,
    full_name,
    contact_number,
    date_of_birth,
    created_at
FROM patient 
ORDER BY created_at DESC 
LIMIT 10;

-- 3. Find users without patient records
SELECT 
    u.id,
    u.email,
    u.email_confirmed_at,
    u.created_at as user_created,
    p.Pid as patient_id,
    p.full_name as patient_name
FROM auth.users u
LEFT JOIN patient p ON u.id = p.Pid
WHERE p.Pid IS NULL
ORDER BY u.created_at DESC;

-- 4. Check RLS policies on patient table
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'patient';

-- 5. Test patient insertion (run as authenticated user)
-- This will only work if you're logged in
INSERT INTO patient (Pid, full_name, contact_number) 
VALUES (auth.uid(), 'Test User Debug', '1234567890')
ON CONFLICT (Pid) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    contact_number = EXCLUDED.contact_number;

-- 6. Check if the test insertion worked
SELECT * FROM patient WHERE full_name = 'Test User Debug';

-- 7. Clean up test data
DELETE FROM patient WHERE full_name = 'Test User Debug';

-- 8. Check recent signup attempts
SELECT 
    u.id,
    u.email,
    u.email_confirmed_at,
    u.created_at,
    CASE 
        WHEN p.Pid IS NOT NULL THEN 'Has Patient Record'
        ELSE 'Missing Patient Record'
    END as status
FROM auth.users u
LEFT JOIN patient p ON u.id = p.Pid
WHERE u.created_at > NOW() - INTERVAL '1 hour'
ORDER BY u.created_at DESC;
