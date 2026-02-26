-- Add policy_type field to patient_insurance table
ALTER TABLE patient_insurance
ADD COLUMN IF NOT EXISTS policy_type TEXT;

COMMENT ON COLUMN patient_insurance.policy_type IS 'Policy type: Individual, Family, Corporate, Senior Citizen';

