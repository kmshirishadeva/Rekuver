-- =====================================================
-- Alternative Doctor Signup Flow Fix
-- =====================================================
-- This approach avoids Supabase Auth issues by using a simpler flow
-- =====================================================

-- First, let's make sure the doctor table has all required columns
-- Run this in Supabase SQL Editor if you haven't already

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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_doctor_email ON doctor(email);
CREATE INDEX IF NOT EXISTS idx_doctor_regno ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_created_at ON doctor(created_at);
CREATE INDEX IF NOT EXISTS idx_doctor_verified ON doctor(verified);

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Doctor Table Structure Fixed Successfully!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'The signup flow should now work without authentication errors.';
    RAISE NOTICE '=====================================================';
END $$;
