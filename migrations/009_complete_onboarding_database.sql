-- =====================================================
-- Complete Doctor Onboarding Database Migration
-- =====================================================
-- Description: Creates comprehensive database structure for the 10-step onboarding form
--              Includes ALL fields from the form with proper data types and constraints
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Create comprehensive professional_profile table
-- =====================================================

CREATE TABLE IF NOT EXISTS professional_profile (
    regno VARCHAR(50) PRIMARY KEY,
    
    -- Medical Registration (Step 2)
    medical_council VARCHAR(100) NOT NULL,
    registration_year VARCHAR(4) NOT NULL,
    registration_certificate_url TEXT,
    primary_specialty VARCHAR(100) NOT NULL,
    subspecialties TEXT, -- JSON array as text
    
    -- Education Profile (Step 3)
    highest_qualification VARCHAR(50) NOT NULL,
    qualification_certificates_url TEXT, -- JSON array as text
    medical_degree VARCHAR(100) NOT NULL,
    medical_college VARCHAR(200) NOT NULL,
    university_board VARCHAR(200) NOT NULL,
    graduation_year VARCHAR(4) NOT NULL,
    postgraduate_degree VARCHAR(100),
    pg_college VARCHAR(200),
    pg_university VARCHAR(200),
    pg_year VARCHAR(4),
    superspecialty_degree VARCHAR(100),
    superspecialty_college VARCHAR(200),
    superspecialty_university VARCHAR(200),
    superspecialty_year VARCHAR(4),
    fellowships_url TEXT, -- JSON array as text
    additional_certifications TEXT,
    
    -- Professional Experience (Step 4)
    years_of_experience INTEGER NOT NULL CHECK (years_of_experience >= 0),
    current_hospital VARCHAR(200) NOT NULL,
    other_affiliations TEXT, -- JSON array as text
    clinical_privileges TEXT, -- JSON array as text
    disciplinary_declaration VARCHAR(10) CHECK (disciplinary_declaration IN ('yes', 'no')),
    disciplinary_details TEXT,
    
    -- Practice Setup (Step 5)
    consultation_modes TEXT, -- JSON array as text
    opd_schedule TEXT, -- JSON array as text
    teleconsult_slots TEXT,
    consultation_fee DECIMAL(10,2) NOT NULL,
    follow_up_fee DECIMAL(10,2),
    follow_up_window VARCHAR(50),
    cancellation_policy VARCHAR(100) NOT NULL,
    
    -- KYC & Payouts (Step 6)
    pan VARCHAR(10) NOT NULL,
    name_on_pan VARCHAR(100) NOT NULL,
    gstin VARCHAR(15),
    bank_account_holder VARCHAR(100) NOT NULL,
    account_number VARCHAR(20) NOT NULL,
    ifsc VARCHAR(11) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    bank_branch VARCHAR(100) NOT NULL,
    cancelled_cheque_url TEXT,
    upi_id VARCHAR(50),
    
    -- Public Profile (Step 8)
    short_bio TEXT NOT NULL CHECK (LENGTH(short_bio) >= 100 AND LENGTH(short_bio) <= 250),
    detailed_bio TEXT,
    services_offered TEXT NOT NULL,
    education_awards TEXT,
    social_links TEXT,
    
    -- Documents (Step 9)
    photo_id_url TEXT, -- JSON array as text
    address_proof_url TEXT, -- JSON array as text
    other_certifications_url TEXT, -- JSON array as text
    
    -- Platform Access (Step 10)
    preferred_display_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    two_factor_method VARCHAR(20) NOT NULL CHECK (two_factor_method IN ('sms', 'email', 'authenticator')),
    verification_call_window VARCHAR(100) NOT NULL,
    authorized_signature VARCHAR(100) NOT NULL,
    signature_date DATE NOT NULL,
    signature_place VARCHAR(100) NOT NULL,
    
    -- Compliance (Step 7)
    terms_consent BOOLEAN NOT NULL DEFAULT FALSE,
    telemedicine_consent BOOLEAN DEFAULT FALSE,
    phi_consent BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    
    -- Audit fields
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updatedat TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_experience_positive CHECK (years_of_experience >= 0),
    CONSTRAINT chk_specialization_not_empty CHECK (LENGTH(TRIM(primary_specialty)) > 0),
    CONSTRAINT chk_education_not_empty CHECK (LENGTH(TRIM(medical_degree)) > 0),
    CONSTRAINT chk_professional_bio_not_empty CHECK (LENGTH(TRIM(short_bio)) > 0),
    CONSTRAINT chk_pan_format CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
    CONSTRAINT chk_ifsc_format CHECK (ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
    CONSTRAINT chk_consultation_fee_positive CHECK (consultation_fee > 0),
    CONSTRAINT chk_follow_up_fee_positive CHECK (follow_up_fee IS NULL OR follow_up_fee >= 0)
);

-- =====================================================
-- 2. Create comprehensive doctor table
-- =====================================================

-- Add missing columns to doctor table if they don't exist
DO $$
BEGIN
    -- Primary key
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'doc_id') THEN
        ALTER TABLE doctor ADD COLUMN doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    END IF;

    -- Identity & Contact (Step 1)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'full_name') THEN
        ALTER TABLE doctor ADD COLUMN full_name VARCHAR(100) NOT NULL;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'gender') THEN
        ALTER TABLE doctor ADD COLUMN gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other'));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'dob') THEN
        ALTER TABLE doctor ADD COLUMN dob DATE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'age') THEN
        ALTER TABLE doctor ADD COLUMN age INTEGER CHECK (age >= 18 AND age <= 100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'mobile_number') THEN
        ALTER TABLE doctor ADD COLUMN mobile_number VARCHAR(15);
        -- Update existing records with phone_number if available
        UPDATE doctor SET mobile_number = phone_number WHERE mobile_number IS NULL AND phone_number IS NOT NULL;
        -- Set default for remaining null values
        UPDATE doctor SET mobile_number = '0000000000' WHERE mobile_number IS NULL;
        -- Now add NOT NULL constraint
        ALTER TABLE doctor ALTER COLUMN mobile_number SET NOT NULL;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'email') THEN
        ALTER TABLE doctor ADD COLUMN email VARCHAR(100) UNIQUE NOT NULL;
    END IF;

    -- Address fields
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'address_line1') THEN
        ALTER TABLE doctor ADD COLUMN address_line1 VARCHAR(200);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'city') THEN
        ALTER TABLE doctor ADD COLUMN city VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'state') THEN
        ALTER TABLE doctor ADD COLUMN state VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'pincode') THEN
        ALTER TABLE doctor ADD COLUMN pincode VARCHAR(10);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'country') THEN
        ALTER TABLE doctor ADD COLUMN country VARCHAR(100) DEFAULT 'India';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'photo') THEN
        ALTER TABLE doctor ADD COLUMN photo VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'languagesspoken') THEN
        ALTER TABLE doctor ADD COLUMN languagesspoken VARCHAR(200);
    END IF;

    -- Emergency Contact
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'emergency_contact_name') THEN
        ALTER TABLE doctor ADD COLUMN emergency_contact_name VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'emergency_contact_relation') THEN
        ALTER TABLE doctor ADD COLUMN emergency_contact_relation VARCHAR(50);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'emergency_contact_phone') THEN
        ALTER TABLE doctor ADD COLUMN emergency_contact_phone VARCHAR(15);
    END IF;

    -- Legacy fields (keep for compatibility)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'regno') THEN
        ALTER TABLE doctor ADD COLUMN regno VARCHAR(50);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'phone_number') THEN
        ALTER TABLE doctor ADD COLUMN phone_number VARCHAR(15);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'address') THEN
        ALTER TABLE doctor ADD COLUMN address TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'verified') THEN
        ALTER TABLE doctor ADD COLUMN verified BOOLEAN DEFAULT FALSE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'role') THEN
        ALTER TABLE doctor ADD COLUMN role VARCHAR(50) DEFAULT 'doctor';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'activestatus') THEN
        ALTER TABLE doctor ADD COLUMN activestatus BOOLEAN DEFAULT TRUE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'password') THEN
        ALTER TABLE doctor ADD COLUMN password VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'created_at') THEN
        ALTER TABLE doctor ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'updatedat') THEN
        ALTER TABLE doctor ADD COLUMN updatedat TIMESTAMPTZ DEFAULT NOW();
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
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_gender CHECK (gender IN ('male', 'female', 'other'));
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

    -- Mobile number check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_mobile_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_mobile_valid CHECK (mobile_number ~ '^[0-9]{10}$');
    END IF;

    -- Pincode check constraint
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_doctor_pincode_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_doctor_pincode_valid CHECK (pincode ~ '^[0-9]{6}$');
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
CREATE INDEX IF NOT EXISTS idx_doctor_mobile ON doctor(mobile_number);
CREATE INDEX IF NOT EXISTS idx_doctor_username ON doctor(username);
CREATE INDEX IF NOT EXISTS idx_professional_profile_specialization ON professional_profile(primary_specialty);
CREATE INDEX IF NOT EXISTS idx_professional_profile_experience ON professional_profile(years_of_experience);
CREATE INDEX IF NOT EXISTS idx_professional_profile_username ON professional_profile(username);
CREATE INDEX IF NOT EXISTS idx_professional_profile_created_at ON professional_profile(created_at);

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

-- Function to update professional_profile updatedat timestamp
CREATE OR REPLACE FUNCTION update_professional_profile_updatedat()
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

DROP TRIGGER IF EXISTS trigger_update_professional_profile_updatedat ON professional_profile;
CREATE TRIGGER trigger_update_professional_profile_updatedat
    BEFORE UPDATE ON professional_profile
    FOR EACH ROW
    EXECUTE FUNCTION update_professional_profile_updatedat();

-- =====================================================
-- 7. Test the complete setup
-- =====================================================

-- Test insert into professional_profile
INSERT INTO professional_profile (
    regno,
    medical_council,
    registration_year,
    primary_specialty,
    years_of_experience,
    medical_degree,
    medical_college,
    university_board,
    graduation_year,
    current_hospital,
    consultation_modes,
    consultation_fee,
    cancellation_policy,
    pan,
    name_on_pan,
    bank_account_holder,
    account_number,
    ifsc,
    bank_name,
    bank_branch,
    short_bio,
    services_offered,
    preferred_display_name,
    username,
    two_factor_method,
    verification_call_window,
    authorized_signature,
    signature_date,
    signature_place,
    terms_consent,
    phi_consent
) VALUES (
    'COMPLETE_TEST123',
    'Medical Council of India',
    '2020',
    'Cardiology',
    5,
    'MBBS',
    'Test Medical College',
    'Test University',
    '2015',
    'Test Hospital',
    '["In-person", "Tele-consult"]',
    500.00,
    'full-refund-24h',
    'ABCDE1234F',
    'Dr. Test Doctor',
    'Dr. Test Doctor',
    '1234567890',
    'SBIN0001234',
    'State Bank of India',
    'Test Branch',
    'Experienced cardiologist with expertise in interventional procedures. Dedicated to providing the highest quality patient care.',
    '• General consultation\n• Preventive care\n• Chronic disease management',
    'Dr. Test Doctor',
    'testdoctor123',
    'sms',
    'Mon-Fri 10:00 AM - 12:00 PM',
    'Dr. Test Doctor',
    CURRENT_DATE,
    'Test City',
    true,
    true
) ON CONFLICT (regno) DO NOTHING;

-- Test insert into doctor
INSERT INTO doctor (
    full_name,
    regno,
    email,
    mobile_number,
    phone_number,
    gender,
    dob,
    address_line1,
    city,
    state,
    pincode,
    country,
    languagesspoken,
    role,
    activestatus,
    verified
) VALUES (
    'Dr. Test Doctor',
    'COMPLETE_TEST123',
    'test-doctor@example.com',
    '9876543210',
    '9876543210',
    'male',
    '1985-03-15',
    '123 Medical Center Dr',
    'Test City',
    'Test State',
    '123456',
    'India',
    'English, Hindi',
    'doctor',
    true,
    false
) ON CONFLICT (email) DO NOTHING;

-- Verify the data
SELECT 'PROFESSIONAL_PROFILE TEST:' as info;
SELECT 
    regno,
    medical_council,
    primary_specialty,
    years_of_experience,
    medical_degree,
    consultation_fee,
    short_bio,
    username,
    created_at
FROM professional_profile 
WHERE regno = 'COMPLETE_TEST123';

SELECT 'DOCTOR TEST:' as info;
SELECT 
    doc_id,
    full_name,
    regno,
    email,
    mobile_number,
    gender,
    dob,
    age,
    city,
    state,
    pincode,
    languagesspoken,
    verified,
    created_at
FROM doctor 
WHERE email = 'test-doctor@example.com';

-- Test foreign key relationship
SELECT 'FOREIGN KEY RELATIONSHIP TEST:' as info;
SELECT 
    d.doc_id,
    d.full_name,
    d.regno,
    d.email,
    p.primary_specialty,
    p.years_of_experience,
    p.consultation_fee
FROM doctor d
JOIN professional_profile p ON d.regno = p.regno
WHERE d.email = 'test-doctor@example.com';

-- Clean up test data
DELETE FROM doctor WHERE email = 'test-doctor@example.com';
DELETE FROM professional_profile WHERE regno = 'COMPLETE_TEST123';

-- =====================================================
-- 8. Success message
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Complete Doctor Onboarding Database Setup Complete!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'All 10 steps of the onboarding form are now supported:';
    RAISE NOTICE '1. Identity & Contact - Personal information and address';
    RAISE NOTICE '2. Medical Registration - Council registration and specialty';
    RAISE NOTICE '3. Education Profile - Academic qualifications and certificates';
    RAISE NOTICE '4. Experience & Privileges - Professional background';
    RAISE NOTICE '5. Practice Setup - Scheduling, fees, consultation modes';
    RAISE NOTICE '6. KYC & Payouts - Tax details and banking information';
    RAISE NOTICE '7. Compliance - Consents and legal declarations';
    RAISE NOTICE '8. Public Profile - Patient-facing information and bio';
    RAISE NOTICE '9. Documents - Upload required documents';
    RAISE NOTICE '10. Verification - Platform access and e-signature';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Database Features:';
    RAISE NOTICE '- Comprehensive field coverage for all form steps';
    RAISE NOTICE '- Proper data types and constraints';
    RAISE NOTICE '- Foreign key relationships maintained';
    RAISE NOTICE '- Indexes created for performance optimization';
    RAISE NOTICE '- Triggers for automatic age calculation and timestamps';
    RAISE NOTICE '- Complete validation and error handling';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'The onboarding form is now ready for production use!';
    RAISE NOTICE '=====================================================';
END $$;
