-- Quick Doctor Table Creation Script
-- Run this if the migration files are having issues

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create doctor table with basic structure
CREATE TABLE IF NOT EXISTS doctor (
    Doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100),
    regno VARCHAR(50),
    email VARCHAR(100),
    phone_number VARCHAR(15),
    password VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add unique constraints
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS uk_doctor_email UNIQUE (email);
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS uk_doctor_regno UNIQUE (regno);

-- Add check constraints
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS chk_doctor_email_valid 
CHECK (email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS chk_doctor_phone_not_empty 
CHECK (phone_number IS NULL OR LENGTH(TRIM(phone_number)) > 0);

ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS chk_doctor_full_name_not_empty 
CHECK (full_name IS NULL OR LENGTH(TRIM(full_name)) > 0);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);

-- Add comments
COMMENT ON TABLE doctor IS 'Doctor accounts and basic information';
COMMENT ON COLUMN doctor.Doc_id IS 'Primary key for doctor records (UUID)';
COMMENT ON COLUMN doctor.full_name IS 'Full name of the doctor';
COMMENT ON COLUMN doctor.regno IS 'Government registration number';
COMMENT ON COLUMN doctor.email IS 'Unique email address for authentication';
COMMENT ON COLUMN doctor.phone_number IS 'Primary contact phone number';
COMMENT ON COLUMN doctor.password IS 'Hashed password for authentication';
COMMENT ON COLUMN doctor.created_at IS 'Timestamp when the record was created';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Doctor table created successfully with basic structure';
    RAISE NOTICE 'You can now run the full migration for additional columns';
END $$;
