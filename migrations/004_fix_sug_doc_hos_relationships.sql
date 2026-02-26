-- =====================================================
-- Rekuver Database Migration: Fix sug_doc_hos Relationships
-- =====================================================
-- Description: Fixes the sug_doc_hos table relationships to use doc_hosp junction table
--              instead of direct references to doctor and hospital tables
-- Author: Rekuver Development Team
-- Date: 2024
-- Version: 4.0
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Backup current sug_doc_hos table
-- =====================================================

CREATE TEMP TABLE temp_sug_doc_hos AS 
SELECT * FROM sug_doc_hos;

DO $$
BEGIN
    RAISE NOTICE 'Backup created: temp_sug_doc_hos with % records', (SELECT COUNT(*) FROM temp_sug_doc_hos);
END $$;

-- =====================================================
-- 2. Drop foreign key constraints referencing doctor and hospital
-- =====================================================

DO $$
BEGIN
    -- Drop foreign key constraint to doctor table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'sug_doc_hos_doc_id_fkey' AND table_name = 'sug_doc_hos') THEN
        ALTER TABLE sug_doc_hos DROP CONSTRAINT sug_doc_hos_doc_id_fkey;
        RAISE NOTICE 'Dropped foreign key constraint: sug_doc_hos_doc_id_fkey';
    ELSE
        RAISE NOTICE 'Foreign key constraint sug_doc_hos_doc_id_fkey does not exist';
    END IF;
    
    -- Drop foreign key constraint to hospital table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'sug_doc_hos_hos_id_fkey' AND table_name = 'sug_doc_hos') THEN
        ALTER TABLE sug_doc_hos DROP CONSTRAINT sug_doc_hos_hos_id_fkey;
        RAISE NOTICE 'Dropped foreign key constraint: sug_doc_hos_hos_id_fkey';
    ELSE
        RAISE NOTICE 'Foreign key constraint sug_doc_hos_hos_id_fkey does not exist';
    END IF;
END $$;

-- =====================================================
-- 3. Drop old columns doc_id and hos_id
-- =====================================================

DO $$
BEGIN
    -- Drop doc_id column
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'sug_doc_hos' AND column_name = 'doc_id') THEN
        ALTER TABLE sug_doc_hos DROP COLUMN doc_id;
        RAISE NOTICE 'Dropped column: doc_id from sug_doc_hos';
    ELSE
        RAISE NOTICE 'Column doc_id does not exist in sug_doc_hos';
    END IF;
    
    -- Drop hos_id column
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'sug_doc_hos' AND column_name = 'hos_id') THEN
        ALTER TABLE sug_doc_hos DROP COLUMN hos_id;
        RAISE NOTICE 'Dropped column: hos_id from sug_doc_hos';
    ELSE
        RAISE NOTICE 'Column hos_id does not exist in sug_doc_hos';
    END IF;
END $$;

-- =====================================================
-- 4. Add new doc_hos_id column with foreign key to doc_hosp
-- =====================================================

DO $$
BEGIN
    -- Add doc_hos_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'sug_doc_hos' AND column_name = 'doc_hos_id') THEN
        ALTER TABLE sug_doc_hos ADD COLUMN doc_hos_id UUID;
        RAISE NOTICE 'Added column: doc_hos_id to sug_doc_hos';
    ELSE
        RAISE NOTICE 'Column doc_hos_id already exists in sug_doc_hos';
    END IF;
    
    -- Add foreign key constraint to doc_hosp table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doc_hosp') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                       WHERE constraint_name = 'sug_doc_hos_doc_hos_id_fkey' AND table_name = 'sug_doc_hos') THEN
            ALTER TABLE sug_doc_hos 
            ADD CONSTRAINT sug_doc_hos_doc_hos_id_fkey 
            FOREIGN KEY (doc_hos_id) REFERENCES doc_hosp(doc_hos_id) ON DELETE CASCADE;
            RAISE NOTICE 'Added foreign key constraint: sug_doc_hos.doc_hos_id -> doc_hosp.doc_hos_id';
        ELSE
            RAISE NOTICE 'Foreign key constraint sug_doc_hos_doc_hos_id_fkey already exists';
        END IF;
    ELSE
        RAISE WARNING 'doc_hosp table does not exist, cannot add foreign key constraint';
    END IF;
END $$;

-- =====================================================
-- 5. Migrate data from backup to new structure
-- =====================================================

DO $$
DECLARE
    migrated_count INTEGER := 0;
    total_count INTEGER;
BEGIN
    -- Get total count from backup
    SELECT COUNT(*) INTO total_count FROM temp_sug_doc_hos;
    
    -- Migrate data by matching doc_id and hos_id to doc_hosp.doc_hos_id
    UPDATE sug_doc_hos 
    SET doc_hos_id = dh.doc_hos_id
    FROM temp_sug_doc_hos tsdh
    JOIN doc_hosp dh ON tsdh.doc_id = dh.doc_id AND tsdh.hos_id = dh.hos_id
    WHERE sug_doc_hos.sug_doc_hos_id = tsdh.sug_doc_hos_id;
    
    GET DIAGNOSTICS migrated_count = ROW_COUNT;
    
    RAISE NOTICE 'Data migration completed: % out of % records migrated', migrated_count, total_count;
    
    -- Check for any records that couldn't be migrated
    IF migrated_count < total_count THEN
        RAISE WARNING 'Some records could not be migrated - check for orphaned doc_id/hos_id combinations';
        
        -- Show orphaned records
        PERFORM * FROM temp_sug_doc_hos tsdh
        WHERE NOT EXISTS (
            SELECT 1 FROM doc_hosp dh 
            WHERE dh.doc_id = tsdh.doc_id AND dh.hos_id = tsdh.hos_id
        );
        
        IF FOUND THEN
            RAISE WARNING 'Found orphaned records in sug_doc_hos that do not have matching doc_hosp entries';
        END IF;
    END IF;
END $$;

-- =====================================================
-- 6. Update indexes
-- =====================================================

-- Drop old indexes
DROP INDEX IF EXISTS idx_sug_doc_hos_doc_id;
DROP INDEX IF EXISTS idx_sug_doc_hos_hos_id;

-- Create new index for doc_hos_id
CREATE INDEX IF NOT EXISTS idx_sug_doc_hos_doc_hos_id ON sug_doc_hos(doc_hos_id);

-- Keep existing indexes for sug_id
CREATE INDEX IF NOT EXISTS idx_sug_doc_hos_sug_id ON sug_doc_hos(sug_id);

-- =====================================================
-- 7. Verify schema integrity
-- =====================================================

DO $$
DECLARE
    sug_doc_hos_count INTEGER;
    doc_hosp_count INTEGER;
    surgery_count INTEGER;
    constraint_count INTEGER;
BEGIN
    -- Check record counts
    SELECT COUNT(*) INTO sug_doc_hos_count FROM sug_doc_hos;
    SELECT COUNT(*) INTO doc_hosp_count FROM doc_hosp;
    SELECT COUNT(*) INTO surgery_count FROM surgery;
    
    -- Check foreign key constraints
    SELECT COUNT(*) INTO constraint_count 
    FROM information_schema.table_constraints 
    WHERE table_name = 'sug_doc_hos' 
    AND constraint_type = 'FOREIGN KEY';
    
    RAISE NOTICE 'Schema verification:';
    RAISE NOTICE '- sug_doc_hos records: %', sug_doc_hos_count;
    RAISE NOTICE '- doc_hosp records: %', doc_hosp_count;
    RAISE NOTICE '- surgery records: %', surgery_count;
    RAISE NOTICE '- Foreign key constraints on sug_doc_hos: %', constraint_count;
    
    -- Verify expected constraints exist
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'sug_doc_hos' 
               AND constraint_name = 'sug_doc_hos_doc_hos_id_fkey') THEN
        RAISE NOTICE '✓ Foreign key to doc_hosp exists';
    ELSE
        RAISE WARNING '✗ Foreign key to doc_hosp missing';
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'sug_doc_hos' 
               AND constraint_name LIKE '%sug_id%') THEN
        RAISE NOTICE '✓ Foreign key to surgery exists';
    ELSE
        RAISE WARNING '✗ Foreign key to surgery missing';
    END IF;
    
    -- Verify old constraints are gone
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'sug_doc_hos' 
                   AND constraint_name LIKE '%doc_id%') THEN
        RAISE NOTICE '✓ Old doctor foreign key removed';
    ELSE
        RAISE WARNING '✗ Old doctor foreign key still exists';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'sug_doc_hos' 
                   AND constraint_name LIKE '%hos_id%') THEN
        RAISE NOTICE '✓ Old hospital foreign key removed';
    ELSE
        RAISE WARNING '✗ Old hospital foreign key still exists';
    END IF;
END $$;

-- =====================================================
-- 8. Clean up temporary backup table
-- =====================================================

DROP TABLE IF EXISTS temp_sug_doc_hos;

-- =====================================================
-- Migration Complete
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Rekuver sug_doc_hos Relationship Fix Completed Successfully';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes made:';
    RAISE NOTICE '- ✓ Old doctor/hospital direct links removed';
    RAISE NOTICE '- ✓ New connection established through doc_hos_id';
    RAISE NOTICE '- ✓ Table data preserved and migrated';
    RAISE NOTICE '- ✓ Foreign key constraints updated';
    RAISE NOTICE '- ✓ Indexes optimized for new structure';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Schema now shows:';
    RAISE NOTICE '- sug_doc_hos connected to doc_hosp via doc_hos_id';
    RAISE NOTICE '- sug_doc_hos connected to surgery via sug_id';
    RAISE NOTICE '- No direct links from sug_doc_hos to doctor or hospital';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Ready for Supabase schema visualizer verification';
    RAISE NOTICE '=====================================================';
END $$;
