-- Create medical_records table for storing patient medical documents
CREATE TABLE IF NOT EXISTS medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient(pid) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'Lab Report', 'Prescription', 'Imaging', 'Diagnostic', 'Other'
  category VARCHAR(100), -- 'General', 'Cardiology', 'Pathology', 'Radiology', etc.
  file_url TEXT NOT NULL, -- URL to file in Supabase Storage
  file_path TEXT NOT NULL, -- Path in storage bucket
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL, -- Size in bytes
  file_type VARCHAR(100) NOT NULL, -- MIME type
  doctor_name VARCHAR(255), -- Name of the doctor who created/uploaded this record
  notes TEXT, -- Additional notes about the record
  record_date DATE, -- Date when the record was created (not upload date)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on patient_id for faster queries
CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON medical_records(patient_id);

-- Create index on type for filtering
CREATE INDEX IF NOT EXISTS idx_medical_records_type ON medical_records(type);

-- Create index on category for filtering
CREATE INDEX IF NOT EXISTS idx_medical_records_category ON medical_records(category);

-- Create index on record_date for sorting
CREATE INDEX IF NOT EXISTS idx_medical_records_record_date ON medical_records(record_date DESC);

-- Enable Row Level Security
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- Policy: Patients can view their own medical records
CREATE POLICY "Patients can view their own medical records"
  ON medical_records
  FOR SELECT
  USING (patient_id = auth.uid());

-- Policy: Patients can insert their own medical records
CREATE POLICY "Patients can insert their own medical records"
  ON medical_records
  FOR INSERT
  WITH CHECK (patient_id = auth.uid());

-- Policy: Patients can update their own medical records
CREATE POLICY "Patients can update their own medical records"
  ON medical_records
  FOR UPDATE
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

-- Policy: Patients can delete their own medical records
CREATE POLICY "Patients can delete their own medical records"
  ON medical_records
  FOR DELETE
  USING (patient_id = auth.uid());

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_medical_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_medical_records_updated_at
  BEFORE UPDATE ON medical_records
  FOR EACH ROW
  EXECUTE FUNCTION update_medical_records_updated_at();

