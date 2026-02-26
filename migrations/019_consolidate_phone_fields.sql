-- Migration: Consolidate contact_number and phone_number into phone_number with country_code
-- This migration:
-- 1. Adds country_code column if it doesn't exist
-- 2. Migrates data from contact_number to phone_number if phone_number is null
-- 3. Drops the contact_number column

-- Step 1: Add country_code column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'patient' 
    AND column_name = 'country_code'
  ) THEN
    ALTER TABLE public.patient 
    ADD COLUMN country_code CHARACTER VARYING(10) DEFAULT '+91';
    
    -- Update existing rows to have default country code
    UPDATE public.patient 
    SET country_code = '+91' 
    WHERE country_code IS NULL;
  END IF;
END $$;

-- Step 2: Migrate data from contact_number to phone_number where phone_number is null
-- This ensures we don't lose any data
UPDATE public.patient 
SET phone_number = contact_number 
WHERE phone_number IS NULL 
  AND contact_number IS NOT NULL;

-- Step 3: Ensure phone_number contains only 10 digits (clean existing data)
-- Remove any non-digit characters and limit to 10 digits
UPDATE public.patient 
SET phone_number = REGEXP_REPLACE(phone_number, '[^0-9]', '', 'g')
WHERE phone_number IS NOT NULL;

UPDATE public.patient 
SET phone_number = SUBSTRING(phone_number, 1, 10)
WHERE phone_number IS NOT NULL 
  AND LENGTH(phone_number) > 10;

-- Step 4: Drop contact_number column
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'patient' 
    AND column_name = 'contact_number'
  ) THEN
    ALTER TABLE public.patient DROP COLUMN contact_number;
  END IF;
END $$;

-- Step 5: Add index on phone_number for faster lookups (if not exists)
CREATE INDEX IF NOT EXISTS idx_patient_phone_number 
ON public.patient USING btree (phone_number) 
TABLESPACE pg_default;

-- Step 6: Add comment to document the structure
COMMENT ON COLUMN public.patient.phone_number IS '10-digit phone number (digits only)';
COMMENT ON COLUMN public.patient.country_code IS 'Country code for phone number (e.g., +91 for India)';

