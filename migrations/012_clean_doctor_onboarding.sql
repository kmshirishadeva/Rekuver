-- =====================================================
-- CLEAN DOCTOR ONBOARDING DATABASE DESIGN
-- =====================================================
-- Description: Clean, modular database design for doctor onboarding
--              No duplicates, no backups - just clean structure
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. DROP EXISTING TABLES (CLEAN SLATE)
-- =====================================================

-- Drop existing tables to start fresh
DROP TABLE IF EXISTS platform_access CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS public_profile CASCADE;
DROP TABLE IF EXISTS compliance CASCADE;
DROP TABLE IF EXISTS kyc_financial CASCADE;
DROP TABLE IF EXISTS practice_setup CASCADE;
DROP TABLE IF EXISTS professional_experience CASCADE;
DROP TABLE IF EXISTS education CASCADE;
DROP TABLE IF EXISTS medical_registration CASCADE;
DROP TABLE IF EXISTS doctor CASCADE;

-- =====================================================
-- 2. CORE DOCTOR TABLE (NO DUPLICATES)
-- =====================================================

-- Main doctor table with only unique, essential fields
CREATE TABLE doctor (
    doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Signup Information (Step 1)
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile_number VARCHAR(15) NOT NULL, -- Only one phone field
    password VARCHAR(255),
    regno VARCHAR(50) UNIQUE, -- Government registration number
    
    -- Basic Personal Info (Step 1)
    gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'Other')),
    dob DATE,
    age INTEGER, -- Will be calculated by trigger
    photo VARCHAR(500), -- URL to profile photo
    
    -- Address Information (Step 1)
    address_line1 VARCHAR(200),
    address_line2 VARCHAR(200),
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    country VARCHAR(100) DEFAULT 'India',
    
    -- Languages (Step 1)
    languages_spoken TEXT[], -- Array of languages
    
    -- Emergency Contact (Step 1)
    emergency_contact_name VARCHAR(100),
    emergency_contact_relation VARCHAR(50),
    emergency_contact_phone VARCHAR(15),
    
    -- Account Status
    role VARCHAR(50) DEFAULT 'doctor',
    active_status BOOLEAN DEFAULT true,
    verified BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_email_valid CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_mobile_valid CHECK (mobile_number ~ '^[0-9]{10}$'),
    CONSTRAINT chk_pincode_valid CHECK (pincode IS NULL OR pincode ~ '^[0-9]{6}$'),
    CONSTRAINT chk_dob_valid CHECK (dob IS NULL OR dob <= CURRENT_DATE),
    CONSTRAINT chk_age_reasonable CHECK (age IS NULL OR (age >= 18 AND age <= 100))
);

-- =====================================================
-- 3. MEDICAL REGISTRATION TABLE
-- =====================================================

-- Medical registration information
CREATE TABLE medical_registration (
    regno VARCHAR(50) PRIMARY KEY,
    doc_id UUID REFERENCES doctor(doc_id) ON DELETE CASCADE,
    
    -- Registration Details (Step 2)
    medical_council VARCHAR(100) NOT NULL,
    registration_number VARCHAR(50) NOT NULL,
    registration_year VARCHAR(4) NOT NULL,
    registration_certificate_url TEXT,
    
    -- Specialty Information (Step 2)
    primary_specialty VARCHAR(100) NOT NULL,
    subspecialties TEXT[], -- Array of subspecialties
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_registration_year CHECK (registration_year ~ '^[0-9]{4}$')
);

-- =====================================================
-- 4. EDUCATION TABLE
-- =====================================================

-- Education qualifications
CREATE TABLE education (
    education_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Basic Education (Step 3)
    highest_qualification VARCHAR(100) NOT NULL,
    qualification_certificates_url TEXT[], -- Array of certificate URLs
    
    -- Medical Degree (Step 3)
    medical_degree VARCHAR(100) NOT NULL,
    medical_college VARCHAR(200) NOT NULL,
    university_board VARCHAR(200) NOT NULL,
    graduation_year VARCHAR(4) NOT NULL,
    
    -- Postgraduate (Step 3)
    postgraduate_degree VARCHAR(100),
    pg_college VARCHAR(200),
    pg_university VARCHAR(200),
    pg_year VARCHAR(4),
    
    -- Super Specialty (Step 3)
    superspecialty_degree VARCHAR(100),
    superspecialty_college VARCHAR(200),
    superspecialty_university VARCHAR(200),
    superspecialty_year VARCHAR(4),
    
    -- Additional Qualifications (Step 3)
    fellowships_url TEXT[], -- Array of fellowship certificate URLs
    additional_certifications TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_graduation_year CHECK (graduation_year ~ '^[0-9]{4}$'),
    CONSTRAINT chk_pg_year CHECK (pg_year IS NULL OR pg_year ~ '^[0-9]{4}$'),
    CONSTRAINT chk_superspecialty_year CHECK (superspecialty_year IS NULL OR superspecialty_year ~ '^[0-9]{4}$')
);

-- =====================================================
-- 5. PROFESSIONAL EXPERIENCE TABLE
-- =====================================================

-- Professional experience and privileges
CREATE TABLE professional_experience (
    experience_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Experience Details (Step 4)
    years_of_experience INTEGER NOT NULL CHECK (years_of_experience >= 0),
    current_hospital VARCHAR(200) NOT NULL,
    
    -- Other Affiliations (Step 4)
    other_affiliations JSONB, -- Array of objects: [{"name": "Hospital", "role": "Consultant"}]
    
    -- Clinical Privileges (Step 4)
    clinical_privileges TEXT[], -- Array of privileges
    
    -- Disciplinary Information (Step 4)
    disciplinary_declaration VARCHAR(10) CHECK (disciplinary_declaration IN ('yes', 'no')),
    disciplinary_details TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. PRACTICE SETUP TABLE
-- =====================================================

-- Practice setup and scheduling
CREATE TABLE practice_setup (
    practice_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Consultation Modes (Step 5)
    consultation_modes TEXT[] NOT NULL, -- Array: ["In-person", "Teleconsultation"]
    
    -- OPD Schedule (Step 5)
    opd_schedule JSONB, -- Array of objects: [{"day": "Monday", "startTime": "09:00", "endTime": "17:00"}]
    
    -- Teleconsultation (Step 5)
    teleconsult_slots VARCHAR(100),
    
    -- Fees (Step 5)
    consultation_fee DECIMAL(10,2) NOT NULL CHECK (consultation_fee >= 0),
    follow_up_fee DECIMAL(10,2),
    follow_up_window VARCHAR(50),
    
    -- Policies (Step 5)
    cancellation_policy TEXT NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. KYC & FINANCIAL TABLE
-- =====================================================

-- KYC and banking information
CREATE TABLE kyc_financial (
    kyc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Tax Information (Step 6)
    pan VARCHAR(10) NOT NULL CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
    name_on_pan VARCHAR(100) NOT NULL,
    gstin VARCHAR(15),
    
    -- Banking Information (Step 6)
    bank_account_holder VARCHAR(100) NOT NULL,
    account_number VARCHAR(20) NOT NULL,
    ifsc VARCHAR(11) NOT NULL CHECK (ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
    bank_name VARCHAR(100) NOT NULL,
    bank_branch VARCHAR(100) NOT NULL,
    cancelled_cheque_url TEXT,
    upi_id VARCHAR(100),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. COMPLIANCE TABLE
-- =====================================================

-- Compliance and consent information
CREATE TABLE compliance (
    compliance_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Consents (Step 7)
    terms_consent BOOLEAN NOT NULL DEFAULT false,
    telemedicine_consent BOOLEAN DEFAULT false,
    phi_consent BOOLEAN NOT NULL DEFAULT false,
    marketing_consent BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 9. PUBLIC PROFILE TABLE
-- =====================================================

-- Public profile information
CREATE TABLE public_profile (
    profile_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Bio Information (Step 8)
    short_bio TEXT NOT NULL CHECK (LENGTH(short_bio) >= 100 AND LENGTH(short_bio) <= 250),
    detailed_bio TEXT,
    services_offered TEXT NOT NULL,
    education_awards TEXT,
    social_links TEXT, -- JSON string of social media links
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 10. DOCUMENTS TABLE
-- =====================================================

-- Document storage
CREATE TABLE documents (
    document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Required Documents (Step 9)
    photo_id_url TEXT,
    address_proof_url TEXT,
    other_certifications_url TEXT[], -- Array of additional document URLs
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 11. PLATFORM ACCESS TABLE
-- =====================================================

-- Platform access and verification
CREATE TABLE platform_access (
    access_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Display Information (Step 10)
    preferred_display_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    
    -- Security (Step 10)
    two_factor_method VARCHAR(20) NOT NULL CHECK (two_factor_method IN ('sms', 'email', 'authenticator')),
    verification_call_window VARCHAR(100) NOT NULL,
    
    -- Signature (Step 10)
    authorized_signature TEXT NOT NULL,
    signature_date VARCHAR(20) NOT NULL,
    signature_place VARCHAR(100) NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 12. INDEXES FOR PERFORMANCE
-- =====================================================

-- Doctor table indexes
CREATE INDEX idx_doctor_email ON doctor(email);
CREATE INDEX idx_doctor_regno ON doctor(regno);
CREATE INDEX idx_doctor_verified ON doctor(verified);
CREATE INDEX idx_doctor_active_status ON doctor(active_status);
CREATE INDEX idx_doctor_created_at ON doctor(created_at);
CREATE INDEX idx_doctor_mobile ON doctor(mobile_number);

-- Medical registration indexes
CREATE INDEX idx_medical_registration_doc_id ON medical_registration(doc_id);
CREATE INDEX idx_medical_registration_specialty ON medical_registration(primary_specialty);

-- Education indexes
CREATE INDEX idx_education_regno ON education(regno);
CREATE INDEX idx_education_degree ON education(medical_degree);

-- Professional experience indexes
CREATE INDEX idx_professional_experience_regno ON professional_experience(regno);
CREATE INDEX idx_professional_experience_years ON professional_experience(years_of_experience);

-- Practice setup indexes
CREATE INDEX idx_practice_setup_regno ON practice_setup(regno);
CREATE INDEX idx_practice_setup_fee ON practice_setup(consultation_fee);

-- KYC financial indexes
CREATE INDEX idx_kyc_financial_regno ON kyc_financial(regno);
CREATE INDEX idx_kyc_financial_pan ON kyc_financial(pan);

-- Compliance indexes
CREATE INDEX idx_compliance_regno ON compliance(regno);

-- Public profile indexes
CREATE INDEX idx_public_profile_regno ON public_profile(regno);

-- Documents indexes
CREATE INDEX idx_documents_regno ON documents(regno);

-- Platform access indexes
CREATE INDEX idx_platform_access_regno ON platform_access(regno);
CREATE INDEX idx_platform_access_username ON platform_access(username);

-- =====================================================
-- 13. TRIGGERS FOR AUTOMATIC UPDATES
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate age from DOB
CREATE OR REPLACE FUNCTION calculate_age()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.dob IS NOT NULL THEN
        NEW.age = EXTRACT(YEAR FROM AGE(NEW.dob));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables
CREATE TRIGGER trigger_doctor_updated_at
    BEFORE UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_doctor_calculate_age
    BEFORE INSERT OR UPDATE ON doctor
    FOR EACH ROW
    EXECUTE FUNCTION calculate_age();

CREATE TRIGGER trigger_medical_registration_updated_at
    BEFORE UPDATE ON medical_registration
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_education_updated_at
    BEFORE UPDATE ON education
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_professional_experience_updated_at
    BEFORE UPDATE ON professional_experience
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_practice_setup_updated_at
    BEFORE UPDATE ON practice_setup
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_kyc_financial_updated_at
    BEFORE UPDATE ON kyc_financial
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_compliance_updated_at
    BEFORE UPDATE ON compliance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_public_profile_updated_at
    BEFORE UPDATE ON public_profile
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_documents_updated_at
    BEFORE UPDATE ON documents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_platform_access_updated_at
    BEFORE UPDATE ON platform_access
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- 14. SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'CLEAN DOCTOR ONBOARDING DATABASE CREATED!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Tables Created:';
    RAISE NOTICE '1. doctor - Core doctor information (NO DUPLICATES)';
    RAISE NOTICE '2. medical_registration - Medical registration details';
    RAISE NOTICE '3. education - Education qualifications';
    RAISE NOTICE '4. professional_experience - Work experience';
    RAISE NOTICE '5. practice_setup - Practice configuration';
    RAISE NOTICE '6. kyc_financial - KYC and banking info';
    RAISE NOTICE '7. compliance - Consents and compliance';
    RAISE NOTICE '8. public_profile - Public-facing information';
    RAISE NOTICE '9. documents - Document storage';
    RAISE NOTICE '10. platform_access - Platform access settings';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Features:';
    RAISE NOTICE '- Clean doctor table with NO duplicate fields';
    RAISE NOTICE '- Only mobile_number (no phone_number duplicate)';
    RAISE NOTICE '- Modular design with proper relationships';
    RAISE NOTICE '- Comprehensive field coverage for all 10 steps';
    RAISE NOTICE '- Proper constraints and validation';
    RAISE NOTICE '- Indexes for performance optimization';
    RAISE NOTICE '- Automatic timestamp updates';
    RAISE NOTICE '- Data integrity with foreign keys';
    RAISE NOTICE '=====================================================';
END $$;
