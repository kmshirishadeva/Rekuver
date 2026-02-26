-- Add settings columns to patient table
ALTER TABLE patient
ADD COLUMN IF NOT EXISTS notifications JSONB,
ADD COLUMN IF NOT EXISTS privacy JSONB,
ADD COLUMN IF NOT EXISTS preferences JSONB;

COMMENT ON COLUMN patient.notifications IS 'Patient notification preferences';
COMMENT ON COLUMN patient.privacy IS 'Patient privacy settings';
COMMENT ON COLUMN patient.preferences IS 'Patient preferences (language, timezone, date format, theme)';

