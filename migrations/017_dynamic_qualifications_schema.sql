-- Migration: Update Education Schema for Dynamic Qualifications
-- This migration updates the education system to support multiple qualifications per doctor

-- First, let's backup the existing education table
CREATE TABLE IF NOT EXISTS education_backup AS SELECT * FROM education;

-- Drop the existing education table
DROP TABLE IF EXISTS education CASCADE;

-- Create new education table with proper structure
CREATE TABLE education (
  education_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctor(doc_id) ON DELETE CASCADE,
  highest_qualification VARCHAR(255) NOT NULL,
  other_highest_qualification VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create qualifications table for individual qualification records
CREATE TABLE qualifications (
  qualification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctor(doc_id) ON DELETE CASCADE,
  degree VARCHAR(255) NOT NULL,
  college VARCHAR(255) NOT NULL,
  university VARCHAR(255) NOT NULL,
  year_of_completion VARCHAR(10) NOT NULL,
  certificate_url TEXT,
  certificate_type VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_education_doctor_id ON education(doctor_id);
CREATE INDEX IF NOT EXISTS idx_qualifications_doctor_id ON qualifications(doctor_id);
CREATE INDEX IF NOT EXISTS idx_qualifications_degree ON qualifications(degree);
CREATE INDEX IF NOT EXISTS idx_qualifications_year ON qualifications(year_of_completion);

-- Add constraints
ALTER TABLE education ADD CONSTRAINT IF NOT EXISTS chk_highest_qualification_not_empty 
  CHECK (LENGTH(TRIM(highest_qualification)) > 0);

ALTER TABLE qualifications ADD CONSTRAINT IF NOT EXISTS chk_qualification_degree_not_empty 
  CHECK (LENGTH(TRIM(degree)) > 0);

ALTER TABLE qualifications ADD CONSTRAINT IF NOT EXISTS chk_qualification_college_not_empty 
  CHECK (LENGTH(TRIM(college)) > 0);

ALTER TABLE qualifications ADD CONSTRAINT IF NOT EXISTS chk_qualification_university_not_empty 
  CHECK (LENGTH(TRIM(university)) > 0);

ALTER TABLE qualifications ADD CONSTRAINT IF NOT EXISTS chk_qualification_year_valid 
  CHECK (year_of_completion ~ '^\d{4}$');

-- Create triggers for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_education_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER IF NOT EXISTS trigger_update_education_updated_at
  BEFORE UPDATE ON education
  FOR EACH ROW
  EXECUTE FUNCTION update_education_updated_at();

CREATE TRIGGER IF NOT EXISTS trigger_update_qualifications_updated_at
  BEFORE UPDATE ON qualifications
  FOR EACH ROW
  EXECUTE FUNCTION update_education_updated_at();

-- Add RLS policies
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE qualifications ENABLE ROW LEVEL SECURITY;

-- Policies for education table
CREATE POLICY IF NOT EXISTS "Users can manage their own education records" ON education
  FOR ALL USING (auth.uid()::text = doctor_id::text);

CREATE POLICY IF NOT EXISTS "Users can view education records" ON education
  FOR SELECT USING (true);

-- Policies for qualifications table
CREATE POLICY IF NOT EXISTS "Users can manage their own qualification records" ON qualifications
  FOR ALL USING (auth.uid()::text = doctor_id::text);

CREATE POLICY IF NOT EXISTS "Users can view qualification records" ON qualifications
  FOR SELECT USING (true);

-- Migrate existing data if any
DO $$
DECLARE
  rec RECORD;
BEGIN
  -- Migrate data from backup table if it exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'education_backup') THEN
    FOR rec IN SELECT DISTINCT regno FROM education_backup LOOP
      -- Insert into new education table
      INSERT INTO education (doctor_id, highest_qualification, other_highest_qualification)
      SELECT 
        d.doc_id,
        eb.highest_qualification,
        NULL
      FROM education_backup eb
      JOIN doctor d ON d.regno = eb.regno
      WHERE eb.regno = rec.regno
      LIMIT 1;
      
      -- Insert into qualifications table
      INSERT INTO qualifications (doctor_id, degree, college, university, year_of_completion, certificate_url, certificate_type)
      SELECT 
        d.doc_id,
        eb.medical_degree,
        eb.medical_college,
        eb.university_board,
        eb.graduation_year,
        NULL,
        NULL
      FROM education_backup eb
      JOIN doctor d ON d.regno = eb.regno
      WHERE eb.regno = rec.regno;
      
      -- Insert PG qualification if exists
      IF EXISTS (SELECT 1 FROM education_backup WHERE regno = rec.regno AND postgraduate_degree IS NOT NULL AND LENGTH(TRIM(postgraduate_degree)) > 0) THEN
        INSERT INTO qualifications (doctor_id, degree, college, university, year_of_completion, certificate_url, certificate_type)
        SELECT 
          d.doc_id,
          eb.postgraduate_degree,
          COALESCE(eb.pg_college, ''),
          COALESCE(eb.pg_university, ''),
          COALESCE(eb.pg_year, ''),
          NULL,
          NULL
        FROM education_backup eb
        JOIN doctor d ON d.regno = eb.regno
        WHERE eb.regno = rec.regno
        AND eb.postgraduate_degree IS NOT NULL 
        AND LENGTH(TRIM(eb.postgraduate_degree)) > 0;
      END IF;
      
      -- Insert Super-specialty qualification if exists
      IF EXISTS (SELECT 1 FROM education_backup WHERE regno = rec.regno AND superspecialty_degree IS NOT NULL AND LENGTH(TRIM(superspecialty_degree)) > 0) THEN
        INSERT INTO qualifications (doctor_id, degree, college, university, year_of_completion, certificate_url, certificate_type)
        SELECT 
          d.doc_id,
          eb.superspecialty_degree,
          COALESCE(eb.superspecialty_college, ''),
          COALESCE(eb.superspecialty_university, ''),
          COALESCE(eb.superspecialty_year, ''),
          NULL,
          NULL
        FROM education_backup eb
        JOIN doctor d ON d.regno = eb.regno
        WHERE eb.regno = rec.regno
        AND eb.superspecialty_degree IS NOT NULL 
        AND LENGTH(TRIM(eb.superspecialty_degree)) > 0;
      END IF;
    END LOOP;
    
    RAISE NOTICE 'Successfully migrated data from backup table';
  END IF;
END $$;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Education schema updated successfully!';
  RAISE NOTICE 'Created new education and qualifications tables';
  RAISE NOTICE 'Set up proper constraints, indexes, and RLS policies';
  RAISE NOTICE 'Migrated existing data from backup table';
END $$;

