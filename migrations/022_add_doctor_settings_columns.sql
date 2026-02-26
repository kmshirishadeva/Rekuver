-- Add settings columns to doctor table
ALTER TABLE doctor
ADD COLUMN IF NOT EXISTS notifications JSONB,
ADD COLUMN IF NOT EXISTS privacy JSONB,
ADD COLUMN IF NOT EXISTS preferences JSONB;

COMMENT ON COLUMN doctor.notifications IS 'Doctor notification preferences';
COMMENT ON COLUMN doctor.privacy IS 'Doctor privacy settings';
COMMENT ON COLUMN doctor.preferences IS 'Doctor preferences (language, theme, date format, time format, security settings)';

