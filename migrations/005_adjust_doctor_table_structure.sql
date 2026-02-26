-- =====================================================
-- Rekuver Database Migration: Doctor Table Structure Adjustment
-- =====================================================
-- Description: Adjusts doctor table structure for signup/onboarding flow
--              Removes specialization and experience from doctor table
--              Keeps them in professional_profile table only
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 5.0
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Remove specialization and experience from doctor table
-- =====================================================

DO $$
BEGIN
    -- Remove specialization column if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'doctor' AND column_name = 'specialization') THEN
        ALTER TABLE doctor DROP COLUMN specialization;
        RAISE NOTICE 'Removed specialization column from doctor table';
    ELSE
        RAISE NOTICE 'specialization column does not exist in doctor table';
    END IF;
    
    -- Remove experience_years column if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'doctor' AND column_name = 'experience_years') THEN
        ALTER TABLE doctor DROP COLUMN experience_years;
        RAISE NOTICE 'Removed experience_years column from doctor table';
    ELSE
        RAISE NOTICE 'experience_years column does not exist in doctor table';
    END IF;
    
    -- Remove hospital_affiliation column if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'doctor' AND column_name = 'hospital_affiliation') THEN
        ALTER TABLE doctor DROP COLUMN hospital_affiliation;
        RAISE NOTICE 'Removed hospital_affiliation column from doctor table';
    ELSE
        RAISE NOTICE 'hospital_affiliation column does not exist in doctor table';
    END IF;
END $$;

-- =====================================================
-- 1.5. Diagnostic: Check current doctor table structure
-- =====================================================

DO $$
DECLARE
    col_record RECORD;
BEGIN
    RAISE NOTICE 'Current doctor table columns:';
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
    
    -- Check for primary key
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_type = 'PRIMARY KEY' AND table_name = 'doctor') THEN
        RAISE NOTICE 'Primary key exists on doctor table';
    ELSE
        RAISE NOTICE 'No primary key found on doctor table';
    END IF;
END $$;

-- =====================================================
-- 2. Ensure doctor table has required columns for signup
-- =====================================================

-- Handle Doc_id column (case-sensitive handling with better error handling)
DO $$
BEGIN
    -- Check if Doc_id (mixed case) already exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'doctor' AND column_name = 'Doc_id') THEN
        RAISE NOTICE 'Doc_id column already exists in doctor table';
    -- Check if doc_id (lowercase) exists and Doc_id doesn't exist
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'doctor' AND column_name = 'doc_id') 
          AND NOT EXISTS (SELECT 1 FROM information_schema.columns 
                          WHERE table_name = 'doctor' AND column_name = 'Doc_id') THEN
        -- Rename doc_id to Doc_id for consistency
        BEGIN
            ALTER TABLE doctor RENAME COLUMN doc_id TO Doc_id;
            RAISE NOTICE 'Renamed doc_id to Doc_id for consistency';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not rename doc_id to Doc_id: %', SQLERRM;
            -- If rename fails, we'll work with the existing doc_id column
            RAISE NOTICE 'Will work with existing doc_id column';
        END;
    ELSE
        -- Neither exists, create new Doc_id column
        BEGIN
            ALTER TABLE doctor ADD COLUMN Doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid();
            RAISE NOTICE 'Added Doc_id column to doctor table';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not add Doc_id column: %', SQLERRM;
        END;
    END IF;
    
    -- Ensure primary key is properly configured
    -- Check if there's already a primary key
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'PRIMARY KEY' AND table_name = 'doctor') THEN
        -- Try to add primary key on Doc_id first, then doc_id as fallback
        BEGIN
            ALTER TABLE doctor ADD CONSTRAINT doctor_pkey PRIMARY KEY (Doc_id);
            RAISE NOTICE 'Made Doc_id the primary key for doctor table';
        EXCEPTION WHEN OTHERS THEN
            BEGIN
                ALTER TABLE doctor ADD CONSTRAINT doctor_pkey PRIMARY KEY (doc_id);
                RAISE NOTICE 'Made doc_id the primary key for doctor table';
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Could not set primary key - column may already be primary key or have constraints: %', SQLERRM;
            END;
        END;
    ELSE
        RAISE NOTICE 'Primary key already exists on doctor table';
    END IF;
END $$;

-- Add full_name column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'full_name') THEN
        ALTER TABLE doctor ADD COLUMN full_name VARCHAR(100);
        RAISE NOTICE 'Added full_name column to doctor table';
    ELSE
        RAISE NOTICE 'full_name column already exists in doctor table';
    END IF;
END $$;

-- Add regno column if it doesn't exist (foreign key to professional_profile)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'regno') THEN
        ALTER TABLE doctor ADD COLUMN regno VARCHAR(50);
        RAISE NOTICE 'Added regno column to doctor table';
    ELSE
        RAISE NOTICE 'regno column already exists in doctor table';
    END IF;
END $$;

-- Add email column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'email') THEN
        ALTER TABLE doctor ADD COLUMN email VARCHAR(100);
        RAISE NOTICE 'Added email column to doctor table';
    ELSE
        RAISE NOTICE 'email column already exists in doctor table';
    END IF;
END $$;

-- Add phone_number column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'phone_number') THEN
        ALTER TABLE doctor ADD COLUMN phone_number VARCHAR(15);
        RAISE NOTICE 'Added phone_number column to doctor table';
    ELSE
        RAISE NOTICE 'phone_number column already exists in doctor table';
    END IF;
END $$;

-- Add password column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'password') THEN
        ALTER TABLE doctor ADD COLUMN password VARCHAR(255);
        RAISE NOTICE 'Added password column to doctor table';
    ELSE
        RAISE NOTICE 'password column already exists in doctor table';
    END IF;
END $$;

-- Add created_at column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'created_at') THEN
        ALTER TABLE doctor ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added created_at column to doctor table';
    ELSE
        RAISE NOTICE 'created_at column already exists in doctor table';
    END IF;
END $$;

-- =====================================================
-- 3. Add foreign key constraint for regno
-- =====================================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'professional_profile') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_doctor_regno_professional_profile' AND table_name = 'doctor') THEN
            ALTER TABLE doctor 
            ADD CONSTRAINT fk_doctor_regno_professional_profile 
            FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;
            RAISE NOTICE 'Added foreign key constraint: doctor.regno -> professional_profile.regno';
        ELSE
            RAISE NOTICE 'Foreign key constraint fk_doctor_regno_professional_profile already exists';
        END IF;
    ELSE
        RAISE WARNING 'professional_profile table does not exist, cannot add foreign key constraint';
    END IF;
END $$;

-- =====================================================
-- 4. Add constraints and indexes
-- =====================================================

-- Add unique constraints
DO $$
BEGIN
    -- Add unique constraint for email (check for any existing unique constraint on email)
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'UNIQUE' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%email%') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_email UNIQUE (email);
        RAISE NOTICE 'Added unique constraint for email';
    ELSE
        RAISE NOTICE 'Unique constraint for email already exists';
    END IF;
    
    -- Add unique constraint for regno (check for any existing unique constraint on regno)
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'UNIQUE' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%regno%') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_regno UNIQUE (regno);
        RAISE NOTICE 'Added unique constraint for regno';
    ELSE
        RAISE NOTICE 'Unique constraint for regno already exists';
    END IF;
END $$;

-- Add check constraints
DO $$
BEGIN
    -- Email validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_email_valid' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_email_valid 
        CHECK (email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
        RAISE NOTICE 'Added email validation constraint';
    ELSE
        RAISE NOTICE 'Email validation constraint already exists';
    END IF;
    
    -- Phone validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_phone_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_phone_not_empty 
        CHECK (phone_number IS NULL OR LENGTH(TRIM(phone_number)) > 0);
        RAISE NOTICE 'Added phone validation constraint';
    ELSE
        RAISE NOTICE 'Phone validation constraint already exists';
    END IF;
    
    -- Full name validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_full_name_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_full_name_not_empty 
        CHECK (full_name IS NULL OR LENGTH(TRIM(full_name)) > 0);
        RAISE NOTICE 'Added full name validation constraint';
    ELSE
        RAISE NOTICE 'Full name validation constraint already exists';
    END IF;
END $$;

-- =====================================================
-- 5. Create indexes for performance
-- =====================================================

-- Drop old indexes if they exist
DROP INDEX IF EXISTS idx_doctor_specialization;
DROP INDEX IF EXISTS idx_doctor_experience_years;

-- Create new indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);

-- =====================================================
-- 6. Add column comments for documentation
-- =====================================================

COMMENT ON COLUMN doctor.Doc_id IS 'Primary key for doctor records (UUID)';
COMMENT ON COLUMN doctor.full_name IS 'Full name of the doctor';
COMMENT ON COLUMN doctor.regno IS 'Government registration number (foreign key to professional_profile)';
COMMENT ON COLUMN doctor.email IS 'Unique email address for authentication';
COMMENT ON COLUMN doctor.phone_number IS 'Primary contact phone number';
COMMENT ON COLUMN doctor.password IS 'Hashed password for authentication';
COMMENT ON COLUMN doctor.created_at IS 'Timestamp when the record was created';

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Rekuver Doctor Table Structure Adjustment Completed';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- ✓ Removed specialization and experience from doctor table';
    RAISE NOTICE '- ✓ Ensured required columns exist for signup flow';
    RAISE NOTICE '- ✓ Added foreign key constraint to professional_profile';
    RAISE NOTICE '- ✓ Added appropriate constraints and indexes';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor table now ready for signup/onboarding flow';
    RAISE NOTICE '=====================================================';
END $$;
