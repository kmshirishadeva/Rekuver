-- =====================================================
-- Mobile Number Cleanup Script
-- =====================================================
-- Description: Cleans up existing mobile numbers to ensure they're 10 digits
--              Run this BEFORE running the main migration
-- =====================================================

-- Clean up existing mobile_number column if it exists
DO $$
BEGIN
    -- Check if mobile_number column exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'mobile_number') THEN
        -- Clean up mobile numbers to ensure they're 10 digits
        UPDATE doctor SET mobile_number = REGEXP_REPLACE(mobile_number, '[^0-9]', '', 'g') WHERE mobile_number IS NOT NULL;
        -- Pad with zeros if less than 10 digits, truncate if more than 10
        UPDATE doctor SET mobile_number = LPAD(SUBSTRING(mobile_number FROM 1 FOR 10), 10, '0') WHERE mobile_number IS NOT NULL;
        -- Set default for null values
        UPDATE doctor SET mobile_number = '0000000000' WHERE mobile_number IS NULL;
        
        RAISE NOTICE 'Cleaned up existing mobile_number data';
    END IF;
    
    -- Also clean up phone_number column for consistency
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'phone_number') THEN
        -- Clean up phone numbers to ensure they're 10 digits
        UPDATE doctor SET phone_number = REGEXP_REPLACE(phone_number, '[^0-9]', '', 'g') WHERE phone_number IS NOT NULL;
        -- Pad with zeros if less than 10 digits, truncate if more than 10
        UPDATE doctor SET phone_number = LPAD(SUBSTRING(phone_number FROM 1 FOR 10), 10, '0') WHERE phone_number IS NOT NULL;
        -- Set default for null values
        UPDATE doctor SET phone_number = '0000000000' WHERE phone_number IS NULL;
        
        RAISE NOTICE 'Cleaned up existing phone_number data';
    END IF;
    
    RAISE NOTICE 'Mobile number cleanup completed successfully!';
END $$;

-- Show the cleaned data (only if columns exist)
DO $$
BEGIN
    -- Check if mobile_number column exists before showing data
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'doctor' AND column_name = 'mobile_number') THEN
        RAISE NOTICE 'Mobile number cleanup completed. Sample data:';
        -- This will be shown in the notice, not as a result set
    ELSE
        RAISE NOTICE 'Mobile number column does not exist yet. Will be created by migration.';
    END IF;
END $$;
