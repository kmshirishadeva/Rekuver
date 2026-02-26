-- Add username and password fields to patient table
-- Note: Password should be hashed before storage. Consider using Supabase Auth for password handling.

ALTER TABLE patient
ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE,
ADD COLUMN IF NOT EXISTS password TEXT; -- Password will be hashed before storage

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_patient_username ON patient(username);

-- Add comment explaining password storage
COMMENT ON COLUMN patient.password IS 'Hashed password - consider using Supabase Auth instead of storing plain passwords';
COMMENT ON COLUMN patient.username IS 'Unique username for patient login';

