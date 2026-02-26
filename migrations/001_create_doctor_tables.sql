-- =====================================================
-- Rekuver Database Migration: Doctor Tables
-- =====================================================
-- Description: Creates Professional_Profile and Doctor_Basic tables
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 1.0
-- =====================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Professional_Profile Table
-- =====================================================
-- Stores professional information for doctors
-- Primary table for doctor professional data

CREATE TABLE IF NOT EXISTS Professional_Profile (
    -- Primary Key
    RegNo VARCHAR(50) PRIMARY KEY,
    
    -- Professional Information
    Specialization VARCHAR(100) NOT NULL,
    SubSpecialties VARCHAR(200),
    Experience INTEGER NOT NULL CHECK (Experience >= 0),
    Education VARCHAR(200) NOT NULL,
    ProfessionalBio TEXT NOT NULL,
    Awards TEXT,
    
    -- Audit Fields
    CreatedAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_experience_positive CHECK (Experience >= 0),
    CONSTRAINT chk_specialization_not_empty CHECK (LENGTH(TRIM(Specialization)) > 0),
    CONSTRAINT chk_education_not_empty CHECK (LENGTH(TRIM(Education)) > 0),
    CONSTRAINT chk_professional_bio_not_empty CHECK (LENGTH(TRIM(ProfessionalBio)) > 0)
);

-- Add comments for documentation
COMMENT ON TABLE Professional_Profile IS 'Stores professional information and credentials for doctors';
COMMENT ON COLUMN Professional_Profile.RegNo IS 'Unique registration number for the doctor (Primary Key)';
COMMENT ON COLUMN Professional_Profile.Specialization IS 'Primary medical specialization (e.g., Cardiology, Neurology)';
COMMENT ON COLUMN Professional_Profile.SubSpecialties IS 'Additional specializations or areas of expertise';
COMMENT ON COLUMN Professional_Profile.Experience IS 'Years of professional experience (must be >= 0)';
COMMENT ON COLUMN Professional_Profile.Education IS 'Educational background and qualifications';
COMMENT ON COLUMN Professional_Profile.ProfessionalBio IS 'Detailed professional biography and background';
COMMENT ON COLUMN Professional_Profile.Awards IS 'Awards, recognitions, and achievements';
COMMENT ON COLUMN Professional_Profile.CreatedAt IS 'Timestamp when the record was created';
COMMENT ON COLUMN Professional_Profile.UpdatedAt IS 'Timestamp when the record was last updated';

-- =====================================================
-- 2. Doctor_Basic Table
-- =====================================================
-- Stores basic information and personal details for doctors
-- References Professional_Profile and Availability_Scheduling tables

CREATE TABLE IF NOT EXISTS Doctor_Basic (
    -- Primary Key
    DocId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    
    -- Foreign Keys
    RegNo VARCHAR(50) REFERENCES Professional_Profile(RegNo) ON DELETE SET NULL,
    ScheduleId INTEGER, -- Will reference Availability_Scheduling(ScheduleId) when that table exists
    
    -- Personal Information
    Name VARCHAR(100) NOT NULL,
    Gender VARCHAR(10) NOT NULL CHECK (Gender IN ('Male', 'Female', 'Other')),
    DOB DATE NOT NULL,
    Age INTEGER GENERATED ALWAYS AS (EXTRACT(YEAR FROM AGE(DOB))) STORED,
    Phone VARCHAR(15) NOT NULL,
    Photo VARCHAR(255),
    LanguagesSpoken VARCHAR(200),
    
    -- Authentication & Account
    Email VARCHAR(100) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Username VARCHAR(50) UNIQUE NOT NULL,
    Role VARCHAR(50) DEFAULT 'doctor',
    
    -- Location & Contact
    Address TEXT NOT NULL,
    
    -- Employment Details
    ActiveStatus BOOLEAN DEFAULT TRUE,
    Salary NUMERIC(12,2) CHECK (Salary >= 0),
    Type VARCHAR(20) CHECK (Type IN ('visiting', 'full-time')),
    
    -- Professional Content
    Review TEXT,
    Blogs TEXT,
    Rating NUMERIC(3,1) DEFAULT 0.0 CHECK (Rating >= 0 AND Rating <= 5),
    
    -- Commission Structure
    PharmacyCommission NUMERIC(6,2) CHECK (PharmacyCommission >= 0),
    DiagnosisCommission NUMERIC(6,2) CHECK (DiagnosisCommission >= 0),
    
    -- Verification Status
    Verified BOOLEAN DEFAULT FALSE,
    
    -- Audit Fields
    CreatedAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Additional Constraints
    CONSTRAINT chk_name_not_empty CHECK (LENGTH(TRIM(Name)) > 0),
    CONSTRAINT chk_email_valid CHECK (Email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_phone_not_empty CHECK (LENGTH(TRIM(Phone)) > 0),
    CONSTRAINT chk_address_not_empty CHECK (LENGTH(TRIM(Address)) > 0),
    CONSTRAINT chk_username_not_empty CHECK (LENGTH(TRIM(Username)) > 0),
    CONSTRAINT chk_password_not_empty CHECK (LENGTH(TRIM(Password)) > 0),
    CONSTRAINT chk_dob_valid CHECK (DOB <= CURRENT_DATE),
    CONSTRAINT chk_age_reasonable CHECK (Age >= 18 AND Age <= 100)
);

-- Add comments for documentation
COMMENT ON TABLE Doctor_Basic IS 'Stores basic personal and account information for doctors';
COMMENT ON COLUMN Doctor_Basic.DocId IS 'Auto-generated unique identifier for the doctor';
COMMENT ON COLUMN Doctor_Basic.RegNo IS 'Foreign key reference to Professional_Profile.RegNo';
COMMENT ON COLUMN Doctor_Basic.ScheduleId IS 'Foreign key reference to Availability_Scheduling.ScheduleId (when available)';
COMMENT ON COLUMN Doctor_Basic.Name IS 'Full name of the doctor';
COMMENT ON COLUMN Doctor_Basic.Gender IS 'Gender identity (Male, Female, Other)';
COMMENT ON COLUMN Doctor_Basic.DOB IS 'Date of birth';
COMMENT ON COLUMN Doctor_Basic.Age IS 'Calculated age based on DOB';
COMMENT ON COLUMN Doctor_Basic.Phone IS 'Primary contact phone number';
COMMENT ON COLUMN Doctor_Basic.Photo IS 'URL or path to doctor profile photo';
COMMENT ON COLUMN Doctor_Basic.LanguagesSpoken IS 'Comma-separated list of languages spoken';
COMMENT ON COLUMN Doctor_Basic.Email IS 'Unique email address for authentication';
COMMENT ON COLUMN Doctor_Basic.Password IS 'Hashed password for authentication';
COMMENT ON COLUMN Doctor_Basic.Username IS 'Unique username for login';
COMMENT ON COLUMN Doctor_Basic.Role IS 'User role (default: doctor)';
COMMENT ON COLUMN Doctor_Basic.Address IS 'Full address including street, city, state, zip';
COMMENT ON COLUMN Doctor_Basic.ActiveStatus IS 'Whether the doctor is currently active';
COMMENT ON COLUMN Doctor_Basic.Salary IS 'Annual salary (if applicable)';
COMMENT ON COLUMN Doctor_Basic.Type IS 'Employment type (visiting or full-time)';
COMMENT ON COLUMN Doctor_Basic.Review IS 'Patient reviews and feedback';
COMMENT ON COLUMN Doctor_Basic.Blogs IS 'Blog posts or articles written by doctor';
COMMENT ON COLUMN Doctor_Basic.Rating IS 'Average rating from patients (0.0 to 5.0)';
COMMENT ON COLUMN Doctor_Basic.PharmacyCommission IS 'Commission percentage for pharmacy referrals';
COMMENT ON COLUMN Doctor_Basic.DiagnosisCommission IS 'Commission percentage for diagnostic services';
COMMENT ON COLUMN Doctor_Basic.Verified IS 'Whether the doctor has completed verification process';
COMMENT ON COLUMN Doctor_Basic.CreatedAt IS 'Timestamp when the record was created';
COMMENT ON COLUMN Doctor_Basic.UpdatedAt IS 'Timestamp when the record was last updated';

-- =====================================================
-- 3. Indexes for Performance
-- =====================================================

-- Indexes for Professional_Profile
CREATE INDEX IF NOT EXISTS idx_professional_profile_specialization 
    ON Professional_Profile(Specialization);

CREATE INDEX IF NOT EXISTS idx_professional_profile_experience 
    ON Professional_Profile(Experience);

-- Indexes for Doctor_Basic
CREATE INDEX IF NOT EXISTS idx_doctor_basic_email 
    ON Doctor_Basic(Email);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_username 
    ON Doctor_Basic(Username);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_regno 
    ON Doctor_Basic(RegNo);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_verified 
    ON Doctor_Basic(Verified);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_active_status 
    ON Doctor_Basic(ActiveStatus);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_type 
    ON Doctor_Basic(Type);

CREATE INDEX IF NOT EXISTS idx_doctor_basic_rating 
    ON Doctor_Basic(Rating);

-- =====================================================
-- 4. Triggers for UpdatedAt
-- =====================================================

-- Function to update UpdatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.UpdatedAt = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for Professional_Profile
DROP TRIGGER IF EXISTS update_professional_profile_updated_at ON Professional_Profile;
CREATE TRIGGER update_professional_profile_updated_at
    BEFORE UPDATE ON Professional_Profile
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger for Doctor_Basic
DROP TRIGGER IF EXISTS update_doctor_basic_updated_at ON Doctor_Basic;
CREATE TRIGGER update_doctor_basic_updated_at
    BEFORE UPDATE ON Doctor_Basic
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. Sample Data (Optional - for testing)
-- =====================================================

-- Uncomment the following section to insert sample data for testing

/*
-- Sample Professional_Profile data
INSERT INTO Professional_Profile (RegNo, Specialization, SubSpecialties, Experience, Education, ProfessionalBio, Awards)
VALUES 
    ('MD001', 'Cardiology', 'Interventional Cardiology, Heart Surgery', 15, 'MD from Harvard Medical School, Fellowship at Johns Hopkins', 'Dr. Smith is a board-certified cardiologist with over 15 years of experience in treating heart conditions.', 'Best Cardiologist Award 2023'),
    ('MD002', 'Neurology', 'Pediatric Neurology, Epilepsy', 12, 'MD from Stanford Medical School, Residency at Mayo Clinic', 'Dr. Johnson specializes in neurological disorders in children and adults.', 'Neurology Excellence Award 2022');

-- Sample Doctor_Basic data
INSERT INTO Doctor_Basic (RegNo, Name, Gender, DOB, Phone, Email, Password, Username, Address, Type, Salary, Verified)
VALUES 
    ('MD001', 'Dr. John Smith', 'Male', '1975-03-15', '+1-555-0101', 'john.smith@rekuver.com', 'hashed_password_1', 'drjohnsmith', '123 Medical Center Dr, Boston, MA 02115', 'full-time', 250000.00, true),
    ('MD002', 'Dr. Sarah Johnson', 'Female', '1980-07-22', '+1-555-0102', 'sarah.johnson@rekuver.com', 'hashed_password_2', 'drsarahjohnson', '456 Neurology Ave, San Francisco, CA 94102', 'full-time', 220000.00, true);
*/

-- =====================================================
-- 6. Grant Permissions (Adjust as needed for your setup)
-- =====================================================

-- Grant permissions to authenticated users (adjust role names as needed)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON Professional_Profile TO authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON Doctor_Basic TO authenticated;
-- GRANT USAGE, SELECT ON SEQUENCE Doctor_Basic_DocId_seq TO authenticated;

-- =====================================================
-- Migration Complete
-- =====================================================

-- Log successful completion
DO $$
BEGIN
    RAISE NOTICE 'Rekuver Doctor Tables Migration Completed Successfully';
    RAISE NOTICE 'Created Tables: Professional_Profile, Doctor_Basic';
    RAISE NOTICE 'Created Indexes: 7 performance indexes';
    RAISE NOTICE 'Created Triggers: UpdatedAt auto-update triggers';
    RAISE NOTICE 'Ready for Rekuver Doctor Onboarding System';
END $$;

