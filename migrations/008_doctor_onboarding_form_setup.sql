-- =====================================================
-- Doctor Onboarding Form Database Migration
-- =====================================================
-- Description: Ensures all required fields exist for the onboarding form
--              Based on the Figma design requirements
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Ensure professional_profile table exists with all fields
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
    updatedat TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_experience_positive CHECK (experience >= 0),
    CONSTRAINT chk_specialization_not_empty CHECK (LENGTH(TRIM(specialization)) > 0),
    CONSTRAINT chk_education_not_empty CHECK (LENGTH(TRIM(education)) > 0),
    CONSTRAINT chk_professional_bio_not_empty CHECK (LENGTH(TRIM(professionalbio)) > 0)
);

-- =====================================================
-- 2. Ensure doctor table has all required fields for onboarding
-- =====================================================

-- Add missing columns to doctor table if they don't exist
DO $$
BEGIN
    -- Add doc_id as primary key if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'doc_id') THEN
        ALTER TABLE doctor ADD COLUMN doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    END IF;

    -- Add full_name if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'full_name') THEN
        ALTER TABLE doctor ADD COLUMN full_name VARCHAR(100);
    END IF;

    -- Add regno if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'regno') THEN
        ALTER TABLE doctor ADD COLUMN regno VARCHAR(50);
    END IF;

    -- Add email if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'email') THEN
        ALTER TABLE doctor ADD COLUMN email VARCHAR(100);
    END IF;

    -- Add phone_number if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'phone_number') THEN
        ALTER TABLE doctor ADD COLUMN phone_number VARCHAR(15);
    END IF;

    -- Add gender if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'gender') THEN
        ALTER TABLE doctor ADD COLUMN gender VARCHAR(10);
    END IF;

    -- Add dob if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'dob') THEN
        ALTER TABLE doctor ADD COLUMN dob DATE;
    END IF;

    -- Add age if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'age') THEN
        ALTER TABLE doctor ADD COLUMN age INTEGER;
    END IF;

    -- Add address if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'address') THEN
        ALTER TABLE doctor ADD COLUMN address TEXT;
    END IF;

    -- Add languagesspoken if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'languagesspoken') THEN
        ALTER TABLE doctor ADD COLUMN languagesspoken VARCHAR(200);
    END IF;

    -- Add photo if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'photo') THEN
        ALTER TABLE doctor ADD COLUMN photo VARCHAR(255);
    END IF;

    -- Add verified if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'verified') THEN
        ALTER TABLE doctor ADD COLUMN verified BOOLEAN DEFAULT FALSE;
    END IF;

    -- Add created_at if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'created_at') THEN
        ALTER TABLE doctor ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
    END IF;

    -- Add updatedat if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'updatedat') THEN
        ALTER TABLE doctor ADD COLUMN updatedat TIMESTAMPTZ DEFAULT NOW();
    END IF;

    -- Add role if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'role') THEN
        ALTER TABLE doctor ADD COLUMN role VARCHAR(50) DEFAULT 'doctor';
    END IF;

    -- Add activestatus if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'activestatus') THEN
        ALTER TABLE doctor ADD COLUMN activestatus BOOLEAN DEFAULT TRUE;
    END IF;

    -- Add password if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'password') THEN
        ALTER TABLE doctor ADD COLUMN password VARCHAR(255);
    END IF;

END $$;

-- =====================================================
-- 3. Add constraints and indexes
-- =====================================================

-- Add unique constraints if they don't exist
DO $$
BEGIN
    -- Email unique constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'doctor_email_key') THEN
        ALTER TABLE doctor ADD CONSTRAINT doctor_email_key UNIQUE (email);
    END IF;

    -- Regno unique constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'uk_doctor_regno') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_regno UNIQUE (regno);
    END IF;

    -- Gender check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_gender') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_gender CHECK (gender IN ('Male', 'Female', 'Other'));
    END IF;

    -- Age check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_age_reasonable') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_age_reasonable CHECK (age >= 18 AND age <= 100);
    END IF;

    -- Email format check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_email_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_email_valid CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
    END IF;

    -- Full name check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_full_name_not_empty') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_full_name_not_empty CHECK (LENGTH(TRIM(full_name)) > 0);
    END IF;

    -- DOB check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_dob_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_dob_valid CHECK (dob <= CURRENT_DATE);
    END IF;

END $$;

-- =====================================================
-- 4. Add foreign key constraint
-- =====================================================

-- Add foreign key from doctor.regno to professional_profile.regno
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'fk_doctor_regno_professional_profile') THEN
        ALTER TABLE doctor ADD CONSTRAINT fk_doctor_regno_professional_profile 
        FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;
    END IF;
END $$;

-- =====================================================
-- 5. Create indexes for performance
-- =====================================================

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(verified);
CREATE INDEX IF NOT EXISTS idx_doctor_active_status ON doctor(activestatus);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);
CREATE INDEX IF NOT EXISTS idx_professional_profile_specialization ON professional_profile(specialization);
CREATE INDEX IF NOT EXISTS idx_professional_profile_experience ON professional_profile(experience);

-- =====================================================
-- 6. Create triggers for automatic updates
-- =====================================================

-- Function to calculate age from DOB
CREATE OR REPLACE FUNCTION calculate_doctor_age()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.dob IS NOT NULL THEN
        NEW.age = EXTRACT(YEAR FROM AGE(NEW.dob));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update updatedat timestamp
CREATE OR REPLACE FUNCTION update_doctor_updatedat()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updatedat = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers if they don't exist
DROP TRIGGER IF EXISTS trigger_calculate_doctor_age ON doctor;
CREATE TRIGGER trigger_calculate_doctor_age
    BEFORE INSERT OR UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION calculate_doctor_age();

DROP TRIGGER IF EXISTS trigger_update_doctor_updatedat ON doctor;
CREATE TRIGGER trigger_update_doctor_updatedat
    BEFORE UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION update_doctor_updatedat();

-- =====================================================
-- 7. Create storage bucket for doctor photos
-- =====================================================

-- Note: This requires Supabase dashboard or API call
-- INSERT INTO storage.buckets (id, name, public) VALUES ('doctor-photos', 'doctor-photos', true);

-- =====================================================
-- 8. Test the setup
-- =====================================================

-- Test insert into professional_profile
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
    'General Medicine',
    'Internal Medicine',
    5,
    'MD from Test University',
    'Test professional bio for onboarding form',
    'Test awards and recognition'
) ON CONFLICT (regno) DO NOTHING;

-- Test insert into doctor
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
    'Test Doctor Onboarding',
    'ONBOARDING_TEST123',
    'test-onboarding@example.com',
    '1234567890',
    'Male',
    '1990-01-01',
    '123 Test Street, Test City, TC 12345',
    'English, Spanish',
    'doctor',
    true,
    false
) ON CONFLICT (email) DO NOTHING;

-- Verify the data
SELECT 'PROFESSIONAL_PROFILE TEST:' as info;
SELECT * FROM professional_profile WHERE regno = 'ONBOARDING_TEST123';

SELECT 'DOCTOR TEST:' as info;
SELECT doc_id, full_name, regno, email, gender, age, verified FROM doctor WHERE email = 'test-onboarding@example.com';

-- Clean up test data
DELETE FROM doctor WHERE email = 'test-onboarding@example.com';
DELETE FROM professional_profile WHERE regno = 'ONBOARDING_TEST123';

-- =====================================================
-- 9. Success message
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Onboarding Form Database Setup Complete!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'All required fields have been added to both tables:';
    RAISE NOTICE '- doctor table: doc_id, full_name, regno, email, phone_number, gender, dob, age, address, languagesspoken, photo, verified';
    RAISE NOTICE '- professional_profile table: regno, specialization, subspecialties, experience, education, professionalbio, awards';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Foreign key constraint: doctor.regno -> professional_profile.regno';
    RAISE NOTICE 'Indexes created for performance optimization';
    RAISE NOTICE 'Triggers created for automatic age calculation and timestamp updates';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'The onboarding form is now ready to use!';
    RAISE NOTICE '=====================================================';
END $$;
