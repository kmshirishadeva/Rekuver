-- Create doctor_reviews table for storing patient reviews and feedback
-- This table links reviews directly to appointments (ap_no)
-- Doctor and patient info can be retrieved from appointment table via doc_hos_id and pid

CREATE TABLE IF NOT EXISTS doctor_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Ensure one review per appointment
    CONSTRAINT unique_appointment_review UNIQUE (appointment_id),
    
    -- Foreign key constraint: link directly to appointment table
    CONSTRAINT fk_review_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(ap_no) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_doctor_reviews_appointment_id ON doctor_reviews(appointment_id);
CREATE INDEX IF NOT EXISTS idx_doctor_reviews_created_at ON doctor_reviews(created_at DESC);

-- Enable RLS
ALTER TABLE doctor_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Patients can view their own reviews (via appointment.pid)
CREATE POLICY "Patients can view own reviews" 
ON doctor_reviews 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM appointment 
        WHERE appointment.ap_no = doctor_reviews.appointment_id 
        AND appointment.pid::text = auth.uid()::text
    )
);

-- Patients can insert their own reviews (via appointment.pid)
CREATE POLICY "Patients can insert own reviews" 
ON doctor_reviews 
FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM appointment 
        WHERE appointment.ap_no = doctor_reviews.appointment_id 
        AND appointment.pid::text = auth.uid()::text
    )
);

-- Patients can update their own reviews (via appointment.pid)
CREATE POLICY "Patients can update own reviews" 
ON doctor_reviews 
FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM appointment 
        WHERE appointment.ap_no = doctor_reviews.appointment_id 
        AND appointment.pid::text = auth.uid()::text
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM appointment 
        WHERE appointment.ap_no = doctor_reviews.appointment_id 
        AND appointment.pid::text = auth.uid()::text
    )
);

-- Public read access for doctor reviews (so doctors can see their reviews)
CREATE POLICY "Public read access for doctor reviews" 
ON doctor_reviews 
FOR SELECT 
USING (true);

-- Add comments
COMMENT ON TABLE doctor_reviews IS 'Stores patient reviews and ratings for doctors after appointments. Links directly to appointment table.';
COMMENT ON COLUMN doctor_reviews.appointment_id IS 'Reference to appointment.ap_no (UUID) - links to appointment table';
COMMENT ON COLUMN doctor_reviews.rating IS 'Rating from 1 to 5 stars';
COMMENT ON COLUMN doctor_reviews.review_text IS 'Optional text feedback from patient';

