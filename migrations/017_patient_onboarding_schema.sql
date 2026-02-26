-- Patient Onboarding Database Schema
-- Comprehensive patient data structure for onboarding

-- Main patient table
ALTER TABLE patient
ADD COLUMN IF NOT EXISTS profile_photo_url TEXT,
ADD COLUMN IF NOT EXISTS blood_group VARCHAR(10),
ADD COLUMN IF NOT EXISTS height_cm INTEGER,
ADD COLUMN IF NOT EXISTS weight_kg INTEGER,
ADD COLUMN IF NOT EXISTS bmi DECIMAL(4,1),
ADD COLUMN IF NOT EXISTS present_address_line1 TEXT,
ADD COLUMN IF NOT EXISTS present_city TEXT,
ADD COLUMN IF NOT EXISTS present_state TEXT,
ADD COLUMN IF NOT EXISTS present_pincode TEXT,
ADD COLUMN IF NOT EXISTS present_country TEXT DEFAULT 'India',
ADD COLUMN IF NOT EXISTS permanent_address_line1 TEXT,
ADD COLUMN IF NOT EXISTS permanent_city TEXT,
ADD COLUMN IF NOT EXISTS permanent_state TEXT,
ADD COLUMN IF NOT EXISTS permanent_pincode TEXT,
ADD COLUMN IF NOT EXISTS permanent_country TEXT DEFAULT 'India',
ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_relation TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Patient medical information table
CREATE TABLE IF NOT EXISTS patient_medical_info (
    info_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    
    -- Medical conditions
    chronic_conditions TEXT[] DEFAULT ARRAY[]::TEXT[],
    current_medications TEXT,
    allergies TEXT,
    allergy_type VARCHAR(50), -- Drug, Food, Environmental, Other
    allergy_description TEXT,
    
    -- Lifestyle
    smoking_status VARCHAR(50), -- Never, Occasionally, Regularly, Quit
    alcohol_consumption VARCHAR(50), -- Never, Occasionally, Regularly, Quit
    exercise_frequency VARCHAR(50), -- None, 1-2 days/week, 3-5 days/week, Daily
    diet_type VARCHAR(50), -- Vegetarian, Non-Vegetarian, Vegan, Eggetarian
    sleep_duration DECIMAL(3,1), -- hours per day
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medical_info_pid ON patient_medical_info(pid);

-- Family medical history table
CREATE TABLE IF NOT EXISTS patient_family_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    member_name TEXT NOT NULL,
    relation TEXT NOT NULL, -- Father, Mother, etc.
    disease TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_family_history_pid ON patient_family_history(pid);

-- Previous surgeries table
CREATE TABLE IF NOT EXISTS patient_surgeries (
    surgery_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    procedure_name TEXT NOT NULL,
    surgery_date DATE,
    hospital_name TEXT,
    doctor_name TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_surgeries_pid ON patient_surgeries(pid);

-- Medical reports table
CREATE TABLE IF NOT EXISTS patient_medical_reports (
    report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    report_name TEXT NOT NULL,
    report_url TEXT NOT NULL, -- URL of uploaded file
    report_type VARCHAR(100), -- Lab Report, X-Ray, MRI, etc.
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_pid ON patient_medical_reports(pid);

-- Insurance information table
CREATE TABLE IF NOT EXISTS patient_insurance (
    insurance_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    has_insurance BOOLEAN DEFAULT TRUE,
    insurance_provider TEXT,
    policy_number TEXT,
    policy_holder_name TEXT,
    group_number TEXT,
    valid_until DATE,
    insurance_card_url TEXT,
    cashless_available BOOLEAN DEFAULT FALSE,
    tpa_name TEXT,
    estimated_coverage TEXT,
    has_co_pay BOOLEAN DEFAULT FALSE,
    co_pay_percentage TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_insurance_pid ON patient_insurance(pid);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_patient_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_patient_updated_at
    BEFORE UPDATE ON patient
    FOR EACH ROW
    EXECUTE FUNCTION update_patient_updated_at();

CREATE TRIGGER trigger_insurance_updated_at
    BEFORE UPDATE ON patient_insurance
    FOR EACH ROW
    EXECUTE FUNCTION update_patient_updated_at();

