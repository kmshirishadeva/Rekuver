-- Migration to add permanent and practice address fields to doctor table
-- This supports the identity and contact form requirements

-- Add permanent address fields
DO $$
BEGIN
    -- Permanent Address Line 1
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_address_line1') THEN
        ALTER TABLE doctor ADD COLUMN permanent_address_line1 VARCHAR(200);
    END IF;

    -- Permanent Address Line 2
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_address_line2') THEN
        ALTER TABLE doctor ADD COLUMN permanent_address_line2 VARCHAR(200);
    END IF;

    -- Permanent City
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_city') THEN
        ALTER TABLE doctor ADD COLUMN permanent_city VARCHAR(100);
    END IF;

    -- Permanent State
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_state') THEN
        ALTER TABLE doctor ADD COLUMN permanent_state VARCHAR(100);
    END IF;

    -- Permanent Pincode
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_pincode') THEN
        ALTER TABLE doctor ADD COLUMN permanent_pincode VARCHAR(10);
    END IF;

    -- Permanent Country
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'permanent_country') THEN
        ALTER TABLE doctor ADD COLUMN permanent_country VARCHAR(100) DEFAULT 'India';
    END IF;

    -- Practice Address Line 1
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_address_line1') THEN
        ALTER TABLE doctor ADD COLUMN practice_address_line1 VARCHAR(200);
    END IF;

    -- Practice Address Line 2
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_address_line2') THEN
        ALTER TABLE doctor ADD COLUMN practice_address_line2 VARCHAR(200);
    END IF;

    -- Practice City
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_city') THEN
        ALTER TABLE doctor ADD COLUMN practice_city VARCHAR(100);
    END IF;

    -- Practice State
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_state') THEN
        ALTER TABLE doctor ADD COLUMN practice_state VARCHAR(100);
    END IF;

    -- Practice Pincode
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_pincode') THEN
        ALTER TABLE doctor ADD COLUMN practice_pincode VARCHAR(10);
    END IF;

    -- Practice Country
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'practice_country') THEN
        ALTER TABLE doctor ADD COLUMN practice_country VARCHAR(100) DEFAULT 'India';
    END IF;

    -- Aadhaar Number for verification
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'doctor' AND column_name = 'aadhaar_number') THEN
        ALTER TABLE doctor ADD COLUMN aadhaar_number VARCHAR(12);
    END IF;

    RAISE NOTICE 'Successfully added permanent and practice address fields to doctor table';
END $$;

-- Add constraints for the new fields
DO $$
BEGIN
    -- Add pincode validation constraint for permanent address
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'doctor' AND constraint_name = 'chk_permanent_pincode_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_permanent_pincode_valid 
        CHECK (permanent_pincode IS NULL OR permanent_pincode ~ '^[0-9]{6}$');
    END IF;

    -- Add pincode validation constraint for practice address
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'doctor' AND constraint_name = 'chk_practice_pincode_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_practice_pincode_valid 
        CHECK (practice_pincode IS NULL OR practice_pincode ~ '^[0-9]{6}$');
    END IF;

    -- Add Aadhaar validation constraint (12 digits)
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'doctor' AND constraint_name = 'chk_aadhaar_valid') THEN
        ALTER TABLE doctor ADD CONSTRAINT chk_aadhaar_valid 
        CHECK (aadhaar_number IS NULL OR aadhaar_number ~ '^[0-9]{12}$');
    END IF;

    RAISE NOTICE 'Successfully added validation constraints for new address fields';
END $$;

-- Add indexes for better performance
DO $$
BEGIN
    -- Index on permanent city for location-based queries
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'doctor' AND indexname = 'idx_doctor_permanent_city') THEN
        CREATE INDEX idx_doctor_permanent_city ON doctor(permanent_city);
    END IF;

    -- Index on practice city for location-based queries
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'doctor' AND indexname = 'idx_doctor_practice_city') THEN
        CREATE INDEX idx_doctor_practice_city ON doctor(practice_city);
    END IF;

    -- Index on Aadhaar for verification queries
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'doctor' AND indexname = 'idx_doctor_aadhaar') THEN
        CREATE INDEX idx_doctor_aadhaar ON doctor(aadhaar_number);
    END IF;

    RAISE NOTICE 'Successfully added indexes for new address fields';
END $$;

-- Add comments for documentation
COMMENT ON COLUMN doctor.permanent_address_line1 IS 'Permanent address line 1';
COMMENT ON COLUMN doctor.permanent_address_line2 IS 'Permanent address line 2';
COMMENT ON COLUMN doctor.permanent_city IS 'Permanent address city';
COMMENT ON COLUMN doctor.permanent_state IS 'Permanent address state';
COMMENT ON COLUMN doctor.permanent_pincode IS 'Permanent address pincode';
COMMENT ON COLUMN doctor.permanent_country IS 'Permanent address country';

COMMENT ON COLUMN doctor.practice_address_line1 IS 'Practice/clinic address line 1';
COMMENT ON COLUMN doctor.practice_address_line2 IS 'Practice/clinic address line 2';
COMMENT ON COLUMN doctor.practice_city IS 'Practice/clinic address city';
COMMENT ON COLUMN doctor.practice_state IS 'Practice/clinic address state';
COMMENT ON COLUMN doctor.practice_pincode IS 'Practice/clinic address pincode';
COMMENT ON COLUMN doctor.practice_country IS 'Practice/clinic address country';

COMMENT ON COLUMN doctor.aadhaar_number IS 'Aadhaar number for identity verification';

RAISE NOTICE 'Migration completed successfully: Added permanent and practice address fields to doctor table';
