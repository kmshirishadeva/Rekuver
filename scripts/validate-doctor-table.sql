-- =====================================================
-- Doctor Table Validation Script
-- =====================================================
-- Description: Validates that the doctor table structure is correct
--              for both signup and onboarding flows
-- =====================================================

DO $$
DECLARE
    col_record RECORD;
    constraint_record RECORD;
    index_record RECORD;
    table_exists BOOLEAN;
    profile_table_exists BOOLEAN;
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Table Structure Validation';
    RAISE NOTICE '=====================================================';
    
    -- Check if tables exist
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'doctor'
    ) INTO table_exists;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'professional_profile'
    ) INTO profile_table_exists;
    
    RAISE NOTICE 'Tables exist:';
    RAISE NOTICE '- doctor: %', CASE WHEN table_exists THEN 'YES' ELSE 'NO' END;
    RAISE NOTICE '- professional_profile: %', CASE WHEN profile_table_exists THEN 'YES' ELSE 'NO' END;
    
    IF NOT table_exists THEN
        RAISE WARNING 'Doctor table does not exist!';
        RETURN;
    END IF;
    
    -- List all columns in doctor table
    RAISE NOTICE '';
    RAISE NOTICE 'Doctor table columns:';
    FOR col_record IN 
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'doctor' 
        ORDER BY ordinal_position
    LOOP
        RAISE NOTICE '  - % (%): nullable=%, default=%', 
            col_record.column_name, 
            col_record.data_type, 
            col_record.is_nullable,
            col_record.column_default;
    END LOOP;
    
    -- Check constraints
    RAISE NOTICE '';
    RAISE NOTICE 'Doctor table constraints:';
    FOR constraint_record IN 
        SELECT constraint_name, constraint_type, check_clause
        FROM information_schema.table_constraints tc
        LEFT JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name
        WHERE tc.table_name = 'doctor'
        ORDER BY tc.constraint_type, tc.constraint_name
    LOOP
        RAISE NOTICE '  - % (%): %', 
            constraint_record.constraint_name,
            constraint_record.constraint_type,
            COALESCE(constraint_record.check_clause, 'N/A');
    END LOOP;
    
    -- Check indexes
    RAISE NOTICE '';
    RAISE NOTICE 'Doctor table indexes:';
    FOR index_record IN 
        SELECT indexname, indexdef
        FROM pg_indexes 
        WHERE tablename = 'doctor'
        ORDER BY indexname
    LOOP
        RAISE NOTICE '  - %: %', 
            index_record.indexname,
            index_record.indexdef;
    END LOOP;
    
    -- Test insert for signup flow
    RAISE NOTICE '';
    RAISE NOTICE 'Testing signup flow fields...';
    BEGIN
        -- Test if we can insert with signup fields only
        INSERT INTO doctor (full_name, regno, email, phone_number, password)
        VALUES ('Test Doctor', 'TEST123', 'test@example.com', '1234567890', 'password123');
        
        RAISE NOTICE '✓ Signup flow test: PASSED';
        
        -- Clean up test record
        DELETE FROM doctor WHERE email = 'test@example.com';
        
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '✗ Signup flow test: FAILED - %', SQLERRM;
    END;
    
    -- Test update for onboarding flow
    RAISE NOTICE 'Testing onboarding flow fields...';
    BEGIN
        -- Insert test record
        INSERT INTO doctor (full_name, regno, email, phone_number, password)
        VALUES ('Test Doctor', 'TEST123', 'test@example.com', '1234567890', 'password123');
        
        -- Test onboarding update
        UPDATE doctor SET 
            gender = 'Male',
            dob = '1990-01-01',
            age = 34,
            photo = 'https://example.com/photo.jpg',
            languages_spoken = 'English, Spanish',
            address = '123 Test St, Test City, TC 12345',
            verified = TRUE
        WHERE email = 'test@example.com';
        
        RAISE NOTICE '✓ Onboarding flow test: PASSED';
        
        -- Clean up test record
        DELETE FROM doctor WHERE email = 'test@example.com';
        
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '✗ Onboarding flow test: FAILED - %', SQLERRM;
        -- Clean up if insert succeeded but update failed
        DELETE FROM doctor WHERE email = 'test@example.com';
    END;
    
    -- Test professional_profile relationship
    IF profile_table_exists THEN
        RAISE NOTICE 'Testing professional_profile relationship...';
        BEGIN
            -- Insert professional profile
            INSERT INTO professional_profile (regno, specialization, experience, education, professionalbio)
            VALUES ('TEST123', 'Cardiology', 10, 'MD from Test University', 'Test bio');
            
            -- Insert doctor with foreign key
            INSERT INTO doctor (full_name, regno, email, phone_number, password)
            VALUES ('Test Doctor', 'TEST123', 'test@example.com', '1234567890', 'password123');
            
            RAISE NOTICE '✓ Professional profile relationship test: PASSED';
            
            -- Clean up
            DELETE FROM doctor WHERE email = 'test@example.com';
            DELETE FROM professional_profile WHERE regno = 'TEST123';
            
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '✗ Professional profile relationship test: FAILED - %', SQLERRM;
            -- Clean up
            DELETE FROM doctor WHERE email = 'test@example.com';
            DELETE FROM professional_profile WHERE regno = 'TEST123';
        END;
    END IF;
    
    RAISE NOTICE '';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Validation Complete';
    RAISE NOTICE '=====================================================';
    
END $$;
