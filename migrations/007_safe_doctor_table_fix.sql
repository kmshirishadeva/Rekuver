-- =====================================================
-- Rekuver Database Migration: Doctor Table Structure Fix
-- =====================================================
-- Description: Safely fixes doctor table structure without dropping existing data
--              Adds missing columns and ensures proper structure for signup/onboarding
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Create professional_profile table if it doesn't exist
-- =====================================================

CREATE TABLE IF NOT EXISTS professional_profile (
    regno VARCHAR(50) PRIMARY KEY,
    specialization VARCHAR(100) NOT NULL,
    subspecialties VARCHAR(200),
    experience INTEGER NOT NULL CHECK (experience >= 0),
    education VARCHAR(200) NOT NULL,
    professionalbio TEXT NOT NULL,
    awards TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_experience_positive CHECK (experience >= 0),
    CONSTRAINT chk_specialization_not_empty CHECK (LENGTH(TRIM(specialization)) > 0),
    CONSTRAINT chk_education_not_empty CHECK (LENGTH(TRIM(education)) > 0),
    CONSTRAINT chk_professional_bio_not_empty CHECK (LENGTH(TRIM(professionalbio)) > 0)
);

-- =====================================================
-- 2. Fix doctor table structure (add missing columns)
-- =====================================================

-- Add missing columns to doctor table if they don't exist
DO $$
BEGIN
    -- Add Doc_id if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'Doc_id') THEN
        ALTER TABLE doctor ADD COLUMN Doc_id UUID DEFAULT gen_random_uuid();
        RAISE NOTICE 'Added Doc_id column to doctor table';
    END IF;
    
    -- Add full_name if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'full_name') THEN
        ALTER TABLE doctor ADD COLUMN full_name VARCHAR(100);
        RAISE NOTICE 'Added full_name column to doctor table';
    END IF;
    
    -- Add regno if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'regno') THEN
        ALTER TABLE doctor ADD COLUMN regno VARCHAR(50);
        RAISE NOTICE 'Added regno column to doctor table';
    END IF;
    
    -- Add email if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'email') THEN
        ALTER TABLE doctor ADD COLUMN email VARCHAR(100);
        RAISE NOTICE 'Added email column to doctor table';
    END IF;
    
    -- Add phone_number if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'phone_number') THEN
        ALTER TABLE doctor ADD COLUMN phone_number VARCHAR(15);
        RAISE NOTICE 'Added phone_number column to doctor table';
    END IF;
    
    -- Add password if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'password') THEN
        ALTER TABLE doctor ADD COLUMN password VARCHAR(255);
        RAISE NOTICE 'Added password column to doctor table';
    END IF;
    
    -- Add created_at if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'created_at') THEN
        ALTER TABLE doctor ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added created_at column to doctor table';
    END IF;
    
    -- Add onboarding columns if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'gender') THEN
        ALTER TABLE doctor ADD COLUMN gender VARCHAR(10);
        RAISE NOTICE 'Added gender column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'dob') THEN
        ALTER TABLE doctor ADD COLUMN dob DATE;
        RAISE NOTICE 'Added dob column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'age') THEN
        ALTER TABLE doctor ADD COLUMN age INTEGER;
        RAISE NOTICE 'Added age column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'photo') THEN
        ALTER TABLE doctor ADD COLUMN photo VARCHAR(255);
        RAISE NOTICE 'Added photo column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'languages_spoken') THEN
        ALTER TABLE doctor ADD COLUMN languages_spoken VARCHAR(200);
        RAISE NOTICE 'Added languages_spoken column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'address') THEN
        ALTER TABLE doctor ADD COLUMN address TEXT;
        RAISE NOTICE 'Added address column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'verified') THEN
        ALTER TABLE doctor ADD COLUMN verified BOOLEAN DEFAULT FALSE;
        RAISE NOTICE 'Added verified column to doctor table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'updated_at') THEN
        ALTER TABLE doctor ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added updated_at column to doctor table';
    END IF;
    
END $$;

-- =====================================================
-- 3. Add constraints and indexes safely
-- =====================================================

-- Add primary key if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'PRIMARY KEY' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT doctor_pkey PRIMARY KEY (Doc_id);
        RAISE NOTICE 'Added primary key to doctor table';
    END IF;
END $$;

-- Add unique constraints if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'UNIQUE' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%email%') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_email UNIQUE (email);
        RAISE NOTICE 'Added unique constraint for email';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'UNIQUE' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%regno%') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_regno UNIQUE (regno);
        RAISE NOTICE 'Added unique constraint for regno';
    END IF;
END $$;

-- Add check constraints if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'CHECK' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%email_valid%') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_email_valid 
        CHECK (email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
        RAISE NOTICE 'Added email validation constraint';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'CHECK' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%gender_valid%') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_gender_valid 
        CHECK (gender IS NULL OR gender IN ('Male', 'Female', 'Other'));
        RAISE NOTICE 'Added gender validation constraint';
    END IF;
END $$;

-- =====================================================
-- 4. Add foreign key relationships
-- =====================================================

-- Add foreign key constraint for regno -> professional_profile(regno)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'FOREIGN KEY' AND table_name = 'doctor' 
                   AND constraint_name LIKE '%regno%') THEN
        ALTER TABLE doctor 
        ADD CONSTRAINT fk_doctor_regno_professional_profile 
        FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;
        RAISE NOTICE 'Added foreign key constraint for regno';
    END IF;
END $$;

-- =====================================================
-- 5. Create indexes for performance (safe)
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(verified);
CREATE INDEX IF NOT EXISTS idx_professional_profile_regno ON professional_profile(regno);
CREATE INDEX IF NOT EXISTS idx_professional_profile_specialization ON professional_profile(specialization);

-- =====================================================
-- 6. Create triggers for automatic updates
-- =====================================================

-- Function to update UpdatedAt timestamp
CREATE OR REPLACE FUNCTION update_doctor_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate Age automatically
CREATE OR REPLACE FUNCTION calculate_doctor_age()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.dob IS NOT NULL THEN
        NEW.age := EXTRACT(YEAR FROM AGE(NEW.dob));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers (drop existing ones first to avoid conflicts)
DROP TRIGGER IF EXISTS trigger_update_doctor_updated_at ON doctor;
DROP TRIGGER IF EXISTS trigger_calculate_doctor_age ON doctor;

CREATE TRIGGER trigger_update_doctor_updated_at
    BEFORE UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION update_doctor_updated_at();

CREATE TRIGGER trigger_calculate_doctor_age
    BEFORE INSERT OR UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION calculate_doctor_age();

-- =====================================================
-- 7. Add column comments for documentation
-- =====================================================

COMMENT ON TABLE doctor IS 'Doctor accounts and personal information';
COMMENT ON TABLE professional_profile IS 'Stores professional information and credentials for doctors';

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Table Structure Fix Completed Successfully';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- ✓ Added all missing columns to doctor table';
    RAISE NOTICE '- ✓ Created professional_profile table';
    RAISE NOTICE '- ✓ Added constraints and indexes';
    RAISE NOTICE '- ✓ Added foreign key relationships';
    RAISE NOTICE '- ✓ Added automatic triggers';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor table now supports:';
    RAISE NOTICE '- Signup flow (basic fields)';
    RAISE NOTICE '- Onboarding flow (additional fields)';
    RAISE NOTICE '- Professional profile relationships';
    RAISE NOTICE '=====================================================';
END $$;
