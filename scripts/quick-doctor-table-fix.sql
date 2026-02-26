-- =====================================================
-- Quick Doctor Table Fix - Run this in Supabase SQL Editor
-- =====================================================
-- This script safely adds missing columns to your existing doctor table
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add missing columns to doctor table
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS Doc_id UUID DEFAULT gen_random_uuid();
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS full_name VARCHAR(100);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS regno VARCHAR(50);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS email VARCHAR(100);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS phone_number VARCHAR(15);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS password VARCHAR(255);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS gender VARCHAR(10);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS dob DATE;
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS age INTEGER;
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS photo VARCHAR(255);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS languages_spoken VARCHAR(200);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT FALSE;
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Add primary key if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_type = 'PRIMARY KEY' AND table_name = 'doctor') THEN
        ALTER TABLE doctor ADD CONSTRAINT doctor_pkey PRIMARY KEY (Doc_id);
        RAISE NOTICE 'Added primary key to doctor table';
    END IF;
END $$;

-- Add unique constraints
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS uk_doctor_email UNIQUE (email);
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS uk_doctor_regno UNIQUE (regno);

-- Add check constraints
ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS chk_email_valid 
CHECK (email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE doctor ADD CONSTRAINT IF NOT EXISTS chk_gender_valid 
CHECK (gender IS NULL OR gender IN ('Male', 'Female', 'Other'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(verified);

-- Create professional_profile table if it doesn't exist
CREATE TABLE IF NOT EXISTS professional_profile (
    regno VARCHAR(50) PRIMARY KEY,
    specialization VARCHAR(100) NOT NULL,
    subspecialties VARCHAR(200),
    experience INTEGER NOT NULL CHECK (experience >= 0),
    education VARCHAR(200) NOT NULL,
    professionalbio TEXT NOT NULL,
    awards TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key constraint
ALTER TABLE doctor 
ADD CONSTRAINT IF NOT EXISTS fk_doctor_regno_professional_profile 
FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Table Fix Completed Successfully!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'All required columns have been added to the doctor table.';
    RAISE NOTICE 'The signup and onboarding flows should now work properly.';
    RAISE NOTICE '=====================================================';
END $$;
