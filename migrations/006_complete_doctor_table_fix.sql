-- =====================================================
-- Rekuver Database Migration: Complete Doctor Table Fix
-- =====================================================
-- Description: Fixes doctor table structure to support signup and onboarding flow
--              Adds all required columns and relationships
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 6.0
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

-- Add comments for professional_profile
COMMENT ON TABLE professional_profile IS 'Stores professional information and credentials for doctors';
COMMENT ON COLUMN professional_profile.regno IS 'Unique registration number for the doctor (Primary Key)';
COMMENT ON COLUMN professional_profile.specialization IS 'Primary medical specialization (e.g., Cardiology, Neurology)';
COMMENT ON COLUMN professional_profile.subspecialties IS 'Additional specializations or areas of expertise';
COMMENT ON COLUMN professional_profile.experience IS 'Years of professional experience (must be >= 0)';
COMMENT ON COLUMN professional_profile.education IS 'Educational background and qualifications';
COMMENT ON COLUMN professional_profile.professionalbio IS 'Detailed professional biography and background';
COMMENT ON COLUMN professional_profile.awards IS 'Awards, recognitions, and achievements';

-- =====================================================
-- 2. Fix doctor table structure
-- =====================================================

-- Drop existing doctor table if it exists (backup first)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor') THEN
        -- Create backup
        CREATE TABLE IF NOT EXISTS doctor_backup AS SELECT * FROM doctor;
        RAISE NOTICE 'Created backup table: doctor_backup';
        
        -- Drop existing table
        DROP TABLE doctor CASCADE;
        RAISE NOTICE 'Dropped existing doctor table';
    END IF;
END $$;

-- Create new doctor table with complete structure
CREATE TABLE doctor (
    -- Primary Key
    Doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Signup fields (required for account creation)
    full_name VARCHAR(100) NOT NULL,
    regno VARCHAR(50),
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    password VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Onboarding fields (added during onboarding)
    gender VARCHAR(10),
    dob DATE,
    age INTEGER,
    photo VARCHAR(255),
    languages_spoken VARCHAR(200),
    address TEXT,
    verified BOOLEAN DEFAULT FALSE,
    
    -- Additional fields for future use
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_email_valid CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_phone_not_empty CHECK (LENGTH(TRIM(phone_number)) > 0),
    CONSTRAINT chk_full_name_not_empty CHECK (LENGTH(TRIM(full_name)) > 0),
    CONSTRAINT chk_gender_valid CHECK (gender IS NULL OR gender IN ('Male', 'Female', 'Other')),
    CONSTRAINT chk_age_reasonable CHECK (age IS NULL OR (age >= 18 AND age <= 100)),
    CONSTRAINT chk_dob_valid CHECK (dob IS NULL OR dob <= CURRENT_DATE)
);

-- =====================================================
-- 3. Add foreign key relationships
-- =====================================================

-- Add foreign key constraint for regno -> professional_profile(regno)
ALTER TABLE doctor 
ADD CONSTRAINT fk_doctor_regno_professional_profile 
FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;

-- =====================================================
-- 4. Create indexes for performance
-- =====================================================

-- Doctor table indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(verified);

-- Professional profile indexes
CREATE INDEX IF NOT EXISTS idx_professional_profile_regno ON professional_profile(regno);
CREATE INDEX IF NOT EXISTS idx_professional_profile_specialization ON professional_profile(specialization);

-- =====================================================
-- 5. Create triggers for automatic updates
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
-- 6. Add column comments for documentation
-- =====================================================

COMMENT ON TABLE doctor IS 'Doctor accounts and personal information';
COMMENT ON COLUMN doctor.Doc_id IS 'Primary key for doctor records (UUID)';
COMMENT ON COLUMN doctor.full_name IS 'Full name of the doctor';
COMMENT ON COLUMN doctor.regno IS 'Government registration number (foreign key to professional_profile)';
COMMENT ON COLUMN doctor.email IS 'Unique email address for authentication';
COMMENT ON COLUMN doctor.phone_number IS 'Primary contact phone number';
COMMENT ON COLUMN doctor.password IS 'Hashed password for authentication';
COMMENT ON COLUMN doctor.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN doctor.gender IS 'Gender identity (Male, Female, Other)';
COMMENT ON COLUMN doctor.dob IS 'Date of birth';
COMMENT ON COLUMN doctor.age IS 'Calculated age based on DOB (auto-calculated)';
COMMENT ON COLUMN doctor.photo IS 'URL or path to doctor profile photo';
COMMENT ON COLUMN doctor.languages_spoken IS 'Comma-separated list of languages spoken';
COMMENT ON COLUMN doctor.address IS 'Full address including street, city, state, zip';
COMMENT ON COLUMN doctor.verified IS 'Whether the doctor has completed onboarding';
COMMENT ON COLUMN doctor.updated_at IS 'Timestamp when the record was last updated';

-- =====================================================
-- 7. Restore data from backup if it exists
-- =====================================================

DO $$
DECLARE
    backup_count INTEGER;
BEGIN
    -- Check if backup exists and has data
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor_backup') THEN
        SELECT COUNT(*) INTO backup_count FROM doctor_backup;
        
        IF backup_count > 0 THEN
            -- Insert data from backup, mapping old columns to new structure
            INSERT INTO doctor (
                Doc_id, full_name, regno, email, phone_number, password, created_at,
                gender, dob, age, photo, languages_spoken, address, verified
            )
            SELECT 
                COALESCE(Doc_id, gen_random_uuid()),
                COALESCE(full_name, 'Unknown'),
                regno,
                email,
                COALESCE(phone_number, ''),
                password,
                COALESCE(created_at, NOW()),
                gender,
                dob,
                age,
                photo,
                languages_spoken,
                address,
                COALESCE(verified, FALSE)
            FROM doctor_backup;
            
            RAISE NOTICE 'Restored % records from backup', backup_count;
        END IF;
        
        -- Drop backup table
        DROP TABLE doctor_backup;
        RAISE NOTICE 'Dropped backup table';
    END IF;
END $$;

-- =====================================================
-- 8. Grant permissions
-- =====================================================

-- Grant permissions to authenticated users
-- GRANT SELECT, INSERT, UPDATE, DELETE ON doctor TO authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON professional_profile TO authenticated;
-- GRANT USAGE, SELECT ON SEQUENCE doctor_Doc_id_seq TO authenticated;

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Rekuver Doctor Table Complete Fix Completed Successfully';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- ✓ Created professional_profile table';
    RAISE NOTICE '- ✓ Recreated doctor table with complete structure';
    RAISE NOTICE '- ✓ Added all required columns for signup and onboarding';
    RAISE NOTICE '- ✓ Added foreign key relationships';
    RAISE NOTICE '- ✓ Created performance indexes';
    RAISE NOTICE '- ✓ Added automatic triggers for age calculation';
    RAISE NOTICE '- ✓ Restored data from backup if available';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor table now supports:';
    RAISE NOTICE '- Signup flow (basic fields)';
    RAISE NOTICE '- Onboarding flow (additional fields)';
    RAISE NOTICE '- Professional profile relationships';
    RAISE NOTICE '=====================================================';
END $$;
