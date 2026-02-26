-- Add subcategory field to medical_records table
ALTER TABLE medical_records 
ADD COLUMN IF NOT EXISTS subcategory VARCHAR(100);

-- Create index on subcategory for filtering
CREATE INDEX IF NOT EXISTS idx_medical_records_subcategory ON medical_records(subcategory);

-- Update comment on type field to reflect new structure
COMMENT ON COLUMN medical_records.type IS 'Main category: Prescriptions, Lab Reports, Imaging Reports, Diagnostics, Visit/Hospital Records';
COMMENT ON COLUMN medical_records.category IS 'Deprecated - use type instead';
COMMENT ON COLUMN medical_records.subcategory IS 'Subcategory within the main type (e.g., Blood Test, X-Ray, ECG, etc.)';

