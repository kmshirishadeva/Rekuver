-- =====================================================
-- Add Photo URL and Photo Type Columns to Doctor Table
-- =====================================================
-- This migration adds photo_url and photo_type columns to the doctor table
-- for storing uploaded photo information
-- =====================================================

-- Add photo_url column
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Add photo_type column  
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS photo_type VARCHAR(20);

-- Add comment for documentation
COMMENT ON COLUMN doctor.photo_url IS 'URL of the uploaded profile photo stored in Supabase Storage';
COMMENT ON COLUMN doctor.photo_type IS 'MIME type of the uploaded photo (image/jpeg, image/png, application/pdf)';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Successfully added photo_url and photo_type columns to doctor table';
END $$;
