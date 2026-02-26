-- Fix RLS policies for medical_records table
-- This migration updates the policies to use auth.uid() instead of email lookup

-- Drop existing policies
DROP POLICY IF EXISTS "Patients can view their own medical records" ON medical_records;
DROP POLICY IF EXISTS "Patients can insert their own medical records" ON medical_records;
DROP POLICY IF EXISTS "Patients can update their own medical records" ON medical_records;
DROP POLICY IF EXISTS "Patients can delete their own medical records" ON medical_records;

-- Recreate policies with correct auth.uid() check
CREATE POLICY "Patients can view their own medical records"
  ON medical_records
  FOR SELECT
  USING (patient_id = auth.uid());

CREATE POLICY "Patients can insert their own medical records"
  ON medical_records
  FOR INSERT
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Patients can update their own medical records"
  ON medical_records
  FOR UPDATE
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Patients can delete their own medical records"
  ON medical_records
  FOR DELETE
  USING (patient_id = auth.uid());

