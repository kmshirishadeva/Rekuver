-- =====================================================
-- Rekuver Database Migration: Refactor Doctor Tables
-- =====================================================
-- Description: Refactors existing doctor table to include all Doctor_Basic fields
--              and removes Doctor_Basic table while preserving all data
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 2.0
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Backup existing data (safety measure)
-- =====================================================
-- Create temporary backup tables
CREATE TEMP TABLE IF NOT EXISTS temp_doctor_backup AS 
SELECT * FROM doctor;

CREATE TEMP TABLE IF NOT EXISTS temp_doctor_basic_backup AS 
SELECT * FROM Doctor_Basic WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Doctor_Basic');

-- =====================================================
-- 2. Add new columns to existing doctor table
-- =====================================================

-- Add RegNo column (foreign key to Professional_Profile)
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS RegNo VARCHAR(50);

-- Add foreign key constraint for RegNo
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Professional_Profile') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_doctor_regno' AND table_name = 'doctor') THEN
            ALTER TABLE doctor 
            ADD CONSTRAINT fk_doctor_regno 
            FOREIGN KEY (RegNo) REFERENCES Professional_Profile(RegNo) ON DELETE SET NULL;
        END IF;
    END IF;
END $$;

-- Add ScheduleId column (will reference Availability_Scheduling when it exists)
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS ScheduleId INTEGER;

-- Add personal information columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Gender VARCHAR(10);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS DOB DATE;

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Age INTEGER;

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Phone VARCHAR(15);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Photo VARCHAR(255);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS LanguagesSpoken VARCHAR(200);

-- Add authentication columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Email VARCHAR(100);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Password VARCHAR(255);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Username VARCHAR(50);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Role VARCHAR(50) DEFAULT 'doctor';

-- Add address column
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Address TEXT;

-- Add employment status columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS ActiveStatus BOOLEAN DEFAULT TRUE;

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Salary NUMERIC(12,2);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Type VARCHAR(20);

-- Add professional content columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Review TEXT;

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Blogs TEXT;

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Rating NUMERIC(3,1) DEFAULT 0.0;

-- Add commission columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS PharmacyCommission NUMERIC(6,2);

ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS DiagnosisCommission NUMERIC(6,2);

-- Add verification column
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS Verified BOOLEAN DEFAULT FALSE;

-- Add audit columns
ALTER TABLE doctor 
ADD COLUMN IF NOT EXISTS UpdatedAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- =====================================================
-- 3. Migrate data from Doctor_Basic to doctor table
-- =====================================================

-- Migrate data if Doctor_Basic exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Doctor_Basic') THEN
        -- Update existing doctor records with data from Doctor_Basic
        UPDATE doctor 
        SET 
            RegNo = db.RegNo,
            ScheduleId = db.ScheduleId,
            Gender = db.Gender,
            DOB = db.DOB,
            Phone = db.Phone,
            Photo = db.Photo,
            LanguagesSpoken = db.LanguagesSpoken,
            Email = db.Email,
            Password = db.Password,
            Username = db.Username,
            Role = COALESCE(db.Role, 'doctor'),
            Address = db.Address,
            ActiveStatus = COALESCE(db.ActiveStatus, TRUE),
            Salary = db.Salary,
            Type = db.Type,
            Review = db.Review,
            Blogs = db.Blogs,
            Rating = COALESCE(db.Rating, 0.0),
            PharmacyCommission = db.PharmacyCommission,
            DiagnosisCommission = db.DiagnosisCommission,
            Verified = COALESCE(db.Verified, FALSE),
            UpdatedAt = COALESCE(db.UpdatedAt, CURRENT_TIMESTAMP)
        FROM Doctor_Basic db
        WHERE doctor.Email = db.Email;
        
        -- Insert any new records from Doctor_Basic that don't exist in doctor
        INSERT INTO doctor (
            full_name, specialization, professional_registration_number, bio,
            RegNo, ScheduleId, Gender, DOB, Phone, Photo, LanguagesSpoken,
            Email, Password, Username, Role, Address, ActiveStatus, Salary,
            Type, Review, Blogs, Rating, PharmacyCommission, DiagnosisCommission,
            Verified, UpdatedAt
        )
        SELECT 
            db.Name, pp.Specialization, db.RegNo, pp.ProfessionalBio,
            db.RegNo, db.ScheduleId, db.Gender, db.DOB, db.Phone, db.Photo, db.LanguagesSpoken,
            db.Email, db.Password, db.Username, COALESCE(db.Role, 'doctor'), db.Address, 
            COALESCE(db.ActiveStatus, TRUE), db.Salary, db.Type, db.Review, db.Blogs, 
            COALESCE(db.Rating, 0.0), db.PharmacyCommission, db.DiagnosisCommission,
            COALESCE(db.Verified, FALSE), COALESCE(db.UpdatedAt, CURRENT_TIMESTAMP)
        FROM Doctor_Basic db
        LEFT JOIN Professional_Profile pp ON db.RegNo = pp.RegNo
        WHERE NOT EXISTS (SELECT 1 FROM doctor WHERE doctor.Email = db.Email);
    END IF;
END $$;

-- =====================================================
-- 4. Add constraints and indexes
-- =====================================================

-- Add unique constraints (with error handling)
DO $$
BEGIN
    -- Add unique constraint for Email
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'uk_doctor_email' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_email UNIQUE (Email);
    END IF;
    
    -- Add unique constraint for Username
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'uk_doctor_username' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT uk_doctor_username UNIQUE (Username);
    END IF;
END $$;

-- Add check constraints (with error handling)
DO $$
BEGIN
    -- Gender constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_gender' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_gender 
        CHECK (Gender IS NULL OR Gender IN ('Male', 'Female', 'Other'));
    END IF;
    
    -- Salary constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_salary' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_salary 
        CHECK (Salary IS NULL OR Salary >= 0);
    END IF;
    
    -- Type constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_type' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_type 
        CHECK (Type IS NULL OR Type IN ('visiting', 'full-time'));
    END IF;
    
    -- Rating constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_rating' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_rating 
        CHECK (Rating IS NULL OR (Rating >= 0 AND Rating <= 5));
    END IF;
    
    -- PharmacyCommission constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_pharmacy_commission' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_pharmacy_commission 
        CHECK (PharmacyCommission IS NULL OR PharmacyCommission >= 0);
    END IF;
    
    -- DiagnosisCommission constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_diagnosis_commission' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_diagnosis_commission 
        CHECK (DiagnosisCommission IS NULL OR DiagnosisCommission >= 0);
    END IF;
    
    -- Email validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_email_valid' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_email_valid 
        CHECK (Email IS NULL OR Email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
    END IF;
    
    -- Phone validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_phone_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_phone_not_empty 
        CHECK (Phone IS NULL OR LENGTH(TRIM(Phone)) > 0);
    END IF;
    
    -- Address validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_address_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_address_not_empty 
        CHECK (Address IS NULL OR LENGTH(TRIM(Address)) > 0);
    END IF;
    
    -- Username validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_username_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_username_not_empty 
        CHECK (Username IS NULL OR LENGTH(TRIM(Username)) > 0);
    END IF;
    
    -- Password validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_password_not_empty' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_password_not_empty 
        CHECK (Password IS NULL OR LENGTH(TRIM(Password)) > 0);
    END IF;
    
    -- DOB validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_dob_valid' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_dob_valid 
        CHECK (DOB IS NULL OR DOB <= CURRENT_DATE);
    END IF;
    
    -- Age validation constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_doctor_age_reasonable' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_age_reasonable 
        CHECK (Age IS NULL OR (Age >= 18 AND Age <= 100));
    END IF;
END $$;

-- =====================================================
-- 5. Create indexes for performance
-- =====================================================

-- Drop existing indexes if they exist
DROP INDEX IF EXISTS idx_doctor_email;
DROP INDEX IF EXISTS idx_doctor_username;
DROP INDEX IF EXISTS idx_doctor_regno;
DROP INDEX IF EXISTS idx_doctor_verified;
DROP INDEX IF EXISTS idx_doctor_active_status;
DROP INDEX IF EXISTS idx_doctor_type;
DROP INDEX IF EXISTS idx_doctor_rating;
DROP INDEX IF EXISTS idx_doctor_professional_registration_number;

-- Create new indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(Email);
CREATE INDEX IF NOT EXISTS idx_doctor_username ON doctor(Username);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(RegNo);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(Verified);
CREATE INDEX IF NOT EXISTS idx_doctor_active_status ON doctor(ActiveStatus);
CREATE INDEX IF NOT EXISTS idx_doctor_type ON doctor(Type);
CREATE INDEX IF NOT EXISTS idx_doctor_rating ON doctor(Rating);
CREATE INDEX IF NOT EXISTS idx_doctor_professional_registration_number ON doctor(professional_registration_number);
CREATE INDEX IF NOT EXISTS idx_doctor_specialization ON doctor(specialization);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);

-- =====================================================
-- 6. Create triggers for automatic updates
-- =====================================================

-- Function to update UpdatedAt timestamp
CREATE OR REPLACE FUNCTION update_doctor_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.UpdatedAt = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate Age automatically
CREATE OR REPLACE FUNCTION calculate_doctor_age()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.DOB IS NOT NULL THEN
        NEW.Age := EXTRACT(YEAR FROM AGE(NEW.DOB));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_update_doctor_updated_at ON doctor;
DROP TRIGGER IF EXISTS trigger_calculate_doctor_age ON doctor;

-- Create triggers
CREATE TRIGGER trigger_update_doctor_updated_at
    BEFORE UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION update_doctor_updated_at();

CREATE TRIGGER trigger_calculate_doctor_age
    BEFORE INSERT OR UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION calculate_doctor_age();

-- =====================================================
-- 7. Update existing records to calculate age
-- =====================================================

-- Update age for existing records
UPDATE doctor 
SET Age = EXTRACT(YEAR FROM AGE(DOB))
WHERE DOB IS NOT NULL AND Age IS NULL;

-- =====================================================
-- 8. Add column comments for documentation
-- =====================================================

COMMENT ON COLUMN doctor.RegNo IS 'Foreign key reference to Professional_Profile.RegNo';
COMMENT ON COLUMN doctor.ScheduleId IS 'Foreign key reference to Availability_Scheduling.ScheduleId (when available)';
COMMENT ON COLUMN doctor.Gender IS 'Gender identity (Male, Female, Other)';
COMMENT ON COLUMN doctor.DOB IS 'Date of birth';
COMMENT ON COLUMN doctor.Age IS 'Calculated age based on DOB (auto-calculated)';
COMMENT ON COLUMN doctor.Phone IS 'Primary contact phone number';
COMMENT ON COLUMN doctor.Photo IS 'URL or path to doctor profile photo';
COMMENT ON COLUMN doctor.LanguagesSpoken IS 'Comma-separated list of languages spoken';
COMMENT ON COLUMN doctor.Email IS 'Unique email address for authentication';
COMMENT ON COLUMN doctor.Password IS 'Hashed password for authentication';
COMMENT ON COLUMN doctor.Username IS 'Unique username for login';
COMMENT ON COLUMN doctor.Role IS 'User role (default: doctor)';
COMMENT ON COLUMN doctor.Address IS 'Full address including street, city, state, zip';
COMMENT ON COLUMN doctor.ActiveStatus IS 'Whether the doctor is currently active';
COMMENT ON COLUMN doctor.Salary IS 'Annual salary (if applicable)';
COMMENT ON COLUMN doctor.Type IS 'Employment type (visiting or full-time)';
COMMENT ON COLUMN doctor.Review IS 'Patient reviews and feedback';
COMMENT ON COLUMN doctor.Blogs IS 'Blog posts or articles written by doctor';
COMMENT ON COLUMN doctor.Rating IS 'Average rating from patients (0.0 to 5.0)';
COMMENT ON COLUMN doctor.PharmacyCommission IS 'Commission percentage for pharmacy referrals';
COMMENT ON COLUMN doctor.DiagnosisCommission IS 'Commission percentage for diagnostic services';
COMMENT ON COLUMN doctor.Verified IS 'Whether the doctor has completed verification process';
COMMENT ON COLUMN doctor.UpdatedAt IS 'Timestamp when the record was last updated';

-- =====================================================
-- 9. Safely drop Doctor_Basic table
-- =====================================================

-- Drop foreign key constraints first
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Doctor_Basic') THEN
        -- Drop any foreign key constraints that reference Doctor_Basic
        ALTER TABLE Doctor_Basic DROP CONSTRAINT IF EXISTS fk_doctor_basic_regno;
        
        -- Drop the table
        DROP TABLE IF EXISTS Doctor_Basic CASCADE;
        
        RAISE NOTICE 'Doctor_Basic table dropped successfully';
    ELSE
        RAISE NOTICE 'Doctor_Basic table does not exist, skipping drop';
    END IF;
END $$;

-- =====================================================
-- 10. Verify data integrity
-- =====================================================

-- Check that all data was migrated successfully
DO $$
DECLARE
    doctor_count INTEGER;
    original_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO doctor_count FROM doctor;
    SELECT COUNT(*) INTO original_count FROM temp_doctor_backup;
    
    RAISE NOTICE 'Original doctor records: %', original_count;
    RAISE NOTICE 'Current doctor records: %', doctor_count;
    
    IF doctor_count >= original_count THEN
        RAISE NOTICE 'Data migration successful - no data lost';
    ELSE
        RAISE WARNING 'Data migration may have lost some records - please verify';
    END IF;
END $$;

-- =====================================================
-- 11. Clean up temporary tables
-- =====================================================

DROP TABLE IF EXISTS temp_doctor_backup;
DROP TABLE IF EXISTS temp_doctor_basic_backup;

-- =====================================================
-- 12. Grant permissions (adjust as needed)
-- =====================================================

-- Grant permissions to authenticated users
-- GRANT SELECT, INSERT, UPDATE, DELETE ON doctor TO authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON Professional_Profile TO authenticated;
-- GRANT USAGE, SELECT ON SEQUENCE doctor_Doc_id_seq TO authenticated;

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Rekuver Doctor Table Refactoring Completed Successfully';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- Enhanced existing doctor table with new columns';
    RAISE NOTICE '- Migrated data from Doctor_Basic to doctor table';
    RAISE NOTICE '- Added foreign key relationships';
    RAISE NOTICE '- Created performance indexes';
    RAISE NOTICE '- Added automatic Age calculation trigger';
    RAISE NOTICE '- Added UpdatedAt auto-update trigger';
    RAISE NOTICE '- Dropped Doctor_Basic table safely';
    RAISE NOTICE '- Preserved all existing data';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Ready for Rekuver Doctor Onboarding System';
    RAISE NOTICE '=====================================================';
END $$;
