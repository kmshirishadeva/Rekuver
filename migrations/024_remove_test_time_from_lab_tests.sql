-- Migration: Remove test_time column from lab_tests table
-- Time is no longer needed for lab test bookings

-- Drop the test_time column
ALTER TABLE lab_tests DROP COLUMN IF EXISTS test_time;

-- Add comment to document the change
COMMENT ON TABLE lab_tests IS 'Stores patient lab test bookings and results. Time field removed as tests are scheduled by date only.';

