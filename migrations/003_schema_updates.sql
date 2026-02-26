-- =====================================================
-- Rekuver Database Migration: Schema Updates
-- =====================================================
-- Description: Updates database schema as per requirements:
--              1. Drop doctor_basic table completely
--              2. Create availability_scheduling table
--              3. Add foreign key constraints
--              4. Remove professional_registration_number field
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 3.0
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Drop doctor_basic table completely
-- =====================================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor_basic') THEN
        -- Drop any foreign key constraints that reference doctor_basic
        ALTER TABLE doctor_basic DROP CONSTRAINT IF EXISTS fk_doctor_basic_regno;
        
        -- Drop the table completely
        DROP TABLE IF EXISTS doctor_basic CASCADE;
        
        RAISE NOTICE 'doctor_basic table dropped successfully';
    ELSE
        RAISE NOTICE 'doctor_basic table does not exist, skipping drop';
    END IF;
END $$;

-- =====================================================
-- 2. Create availability_scheduling table
-- =====================================================

CREATE TABLE IF NOT EXISTS availability_scheduling (
    scheduleid SERIAL PRIMARY KEY,
    availabledays VARCHAR(100),
    timeslots VARCHAR(100),
    appointmentduration INT,
    consultationfee DECIMAL(10,2),
    onlineconsultation BOOLEAN,
    totalbookings INT,
    acceptedbookings INT,
    upcomingbookings INT,
    rejectedbookings INT,
    reschedulings INT,
    patienthistory TEXT,
    sms TEXT
);

-- Add comments for documentation
COMMENT ON TABLE availability_scheduling IS 'Stores doctor availability and scheduling information';
COMMENT ON COLUMN availability_scheduling.scheduleid IS 'Primary key for scheduling records';
COMMENT ON COLUMN availability_scheduling.availabledays IS 'Days of the week when doctor is available';
COMMENT ON COLUMN availability_scheduling.timeslots IS 'Time slots when doctor is available';
COMMENT ON COLUMN availability_scheduling.appointmentduration IS 'Duration of each appointment in minutes';
COMMENT ON COLUMN availability_scheduling.consultationfee IS 'Fee charged for consultation';
COMMENT ON COLUMN availability_scheduling.onlineconsultation IS 'Whether doctor offers online consultations';
COMMENT ON COLUMN availability_scheduling.totalbookings IS 'Total number of bookings made';
COMMENT ON COLUMN availability_scheduling.acceptedbookings IS 'Number of accepted bookings';
COMMENT ON COLUMN availability_scheduling.upcomingbookings IS 'Number of upcoming bookings';
COMMENT ON COLUMN availability_scheduling.rejectedbookings IS 'Number of rejected bookings';
COMMENT ON COLUMN availability_scheduling.reschedulings IS 'Number of rescheduled appointments';
COMMENT ON COLUMN availability_scheduling.patienthistory IS 'Patient history notes';
COMMENT ON COLUMN availability_scheduling.sms IS 'SMS notifications content';

-- Add constraints for availability_scheduling
DO $$
BEGIN
    -- Add check constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_appointment_duration' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_appointment_duration 
        CHECK (appointmentduration IS NULL OR appointmentduration > 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_consultation_fee' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_consultation_fee 
        CHECK (consultationfee IS NULL OR consultationfee >= 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_total_bookings' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_total_bookings 
        CHECK (totalbookings IS NULL OR totalbookings >= 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_accepted_bookings' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_accepted_bookings 
        CHECK (acceptedbookings IS NULL OR acceptedbookings >= 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_upcoming_bookings' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_upcoming_bookings 
        CHECK (upcomingbookings IS NULL OR upcomingbookings >= 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_rejected_bookings' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_rejected_bookings 
        CHECK (rejectedbookings IS NULL OR rejectedbookings >= 0);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'chk_availability_reschedulings' AND table_name = 'availability_scheduling') THEN
        ALTER TABLE availability_scheduling ADD CONSTRAINT chk_availability_reschedulings 
        CHECK (reschedulings IS NULL OR reschedulings >= 0);
    END IF;
END $$;

-- Create indexes for availability_scheduling
CREATE INDEX IF NOT EXISTS idx_availability_scheduling_scheduleid ON availability_scheduling(scheduleid);
CREATE INDEX IF NOT EXISTS idx_availability_scheduling_onlineconsultation ON availability_scheduling(onlineconsultation);

-- =====================================================
-- 3. Remove professional_registration_number field from doctor table
-- =====================================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'doctor' AND column_name = 'professional_registration_number') THEN
        
        -- Drop the index first if it exists
        DROP INDEX IF EXISTS idx_doctor_professional_registration_number;
        
        -- Drop the column
        ALTER TABLE doctor DROP COLUMN IF EXISTS professional_registration_number;
        
        RAISE NOTICE 'professional_registration_number field removed from doctor table';
    ELSE
        RAISE NOTICE 'professional_registration_number field does not exist in doctor table';
    END IF;
END $$;

-- =====================================================
-- 4. Add foreign key constraints
-- =====================================================

-- Add foreign key constraint for regno -> professional_profile(regno)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'professional_profile') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'fk_doctor_regno_professional_profile' AND table_name = 'doctor') THEN
            ALTER TABLE doctor 
            ADD CONSTRAINT fk_doctor_regno_professional_profile 
            FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;
            
            RAISE NOTICE 'Foreign key constraint added: doctor.regno -> professional_profile.regno';
        ELSE
            RAISE NOTICE 'Foreign key constraint already exists: doctor.regno -> professional_profile.regno';
        END IF;
    ELSE
        RAISE WARNING 'professional_profile table does not exist, skipping foreign key constraint';
    END IF;
END $$;

-- Add foreign key constraint for scheduleid -> availability_scheduling(scheduleid)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'fk_doctor_scheduleid_availability_scheduling' AND table_name = 'doctor') THEN
        ALTER TABLE doctor 
        ADD CONSTRAINT fk_doctor_scheduleid_availability_scheduling 
        FOREIGN KEY (scheduleid) REFERENCES availability_scheduling(scheduleid) ON DELETE SET NULL;
        
        RAISE NOTICE 'Foreign key constraint added: doctor.scheduleid -> availability_scheduling.scheduleid';
    ELSE
        RAISE NOTICE 'Foreign key constraint already exists: doctor.scheduleid -> availability_scheduling.scheduleid';
    END IF;
END $$;

-- =====================================================
-- 5. Update indexes
-- =====================================================

-- Drop the old index for professional_registration_number (already done above)
-- Create new indexes for the foreign keys
CREATE INDEX IF NOT EXISTS idx_doctor_regno_fk ON doctor(regno);
CREATE INDEX IF NOT EXISTS idx_doctor_scheduleid_fk ON doctor(scheduleid);

-- =====================================================
-- 6. Grant permissions
-- =====================================================

-- Grant permissions to authenticated users for the new table
-- GRANT SELECT, INSERT, UPDATE, DELETE ON availability_scheduling TO authenticated;
-- GRANT USAGE, SELECT ON SEQUENCE availability_scheduling_scheduleid_seq TO authenticated;

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Rekuver Schema Updates Completed Successfully';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- Dropped doctor_basic table completely';
    RAISE NOTICE '- Created availability_scheduling table';
    RAISE NOTICE '- Added foreign key constraints:';
    RAISE NOTICE '  * doctor.regno -> professional_profile.regno';
    RAISE NOTICE '  * doctor.scheduleid -> availability_scheduling.scheduleid';
    RAISE NOTICE '- Removed professional_registration_number field from doctor table';
    RAISE NOTICE '- Added appropriate indexes and constraints';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Schema updates complete - ready for use';
    RAISE NOTICE '=====================================================';
END $$;
