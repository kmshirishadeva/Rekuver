-- Migration: Create lab_tests table for patient lab test bookings
-- This table stores lab test bookings with all relevant information

CREATE TABLE IF NOT EXISTS lab_tests (
    lab_test_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pid UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
    
    -- Test Information
    test_names TEXT[] NOT NULL, -- Array of test names
    preferred_lab TEXT NOT NULL,
    test_date DATE NOT NULL,
    test_time TIME,
    test_mode TEXT NOT NULL CHECK (test_mode IN ('in-lab', 'home')), -- 'in-lab' or 'home'
    
    -- Location Information
    lab_address TEXT, -- For in-lab visits
    collection_address TEXT, -- For home collection
    
    -- Files
    prescription_url TEXT, -- URL to uploaded prescription file in Supabase Storage
    
    -- Payment
    payment_mode TEXT NOT NULL CHECK (payment_mode IN ('Online Payment', 'Pay at Lab', 'Insurance Covered')),
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    
    -- Status
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled', 'sample_collected', 'report_ready')),
    
    -- Results
    result_status TEXT CHECK (result_status IN ('Normal', 'Abnormal', 'Low', 'High', 'Pending')),
    report_url TEXT, -- URL to uploaded report file in Supabase Storage
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_lab_tests_pid ON lab_tests(pid);
CREATE INDEX IF NOT EXISTS idx_lab_tests_test_date ON lab_tests(test_date);
CREATE INDEX IF NOT EXISTS idx_lab_tests_status ON lab_tests(status);
CREATE INDEX IF NOT EXISTS idx_lab_tests_payment_status ON lab_tests(payment_status);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_lab_tests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_lab_tests_updated_at
    BEFORE UPDATE ON lab_tests
    FOR EACH ROW
    EXECUTE FUNCTION update_lab_tests_updated_at();

-- Add comments for documentation
COMMENT ON TABLE lab_tests IS 'Stores patient lab test bookings and results';
COMMENT ON COLUMN lab_tests.test_names IS 'Array of test names selected by patient';
COMMENT ON COLUMN lab_tests.test_mode IS 'in-lab for lab visit, home for home collection';
COMMENT ON COLUMN lab_tests.prescription_url IS 'URL to prescription file uploaded to Supabase Storage';
COMMENT ON COLUMN lab_tests.report_url IS 'URL to lab report file uploaded to Supabase Storage';

