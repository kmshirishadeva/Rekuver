-- =====================================================
-- UPDATE PROFESSIONAL EXPERIENCE TABLE
-- AND REMOVE DOCUMENTS TABLE
-- =====================================================
-- Description: Update professional_experience table to match new form structure
--              Remove documents table as it's being merged into other sections
-- =====================================================

-- =====================================================
-- 1. DROP DOCUMENTS TABLE
-- =====================================================

DROP TABLE IF EXISTS documents CASCADE;

-- =====================================================
-- 2. DROP AND RECREATE PROFESSIONAL_EXPERIENCE TABLE
-- =====================================================

-- Drop existing professional_experience table
DROP TABLE IF EXISTS professional_experience CASCADE;

-- Recreate with new structure matching the form
CREATE TABLE professional_experience (
    experience_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regno VARCHAR(50) REFERENCES medical_registration(regno) ON DELETE CASCADE,
    
    -- Experience Details (Step 4) - New structure
    post_mbbs_experience VARCHAR(10) NOT NULL,
    post_pg_experience VARCHAR(10),
    post_super_specialty_experience VARCHAR(10),
    
    -- Primary Hospital (Step 4) - JSONB structure
    current_primary_hospital JSONB NOT NULL, -- {"name": "...", "roleType": "...", "roleDesignation": "...", "clinicalPrivilege": "...", "privilegeValidTo": "..."}
    
    -- Other Affiliations (Step 4) - Array of JSONB objects
    other_affiliations JSONB, -- [{"name": "...", "roleType": "...", "roleDesignation": "...", "clinicalPrivilege": "...", "privilegeValidTo": "..."}, ...]
    
    -- Disciplinary Information (Step 4)
    disciplinary_declaration VARCHAR(10) CHECK (disciplinary_declaration IN ('yes', 'no')),
    disciplinary_details TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. RE-CREATE INDEXES
-- =====================================================

-- Professional experience indexes
CREATE INDEX idx_professional_experience_regno ON professional_experience(regno);

-- =====================================================
-- 4. RE-CREATE TRIGGERS
-- =====================================================

CREATE TRIGGER trigger_professional_experience_updated_at
    BEFORE UPDATE ON professional_experience
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- 5. SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'PROFESSIONAL EXPERIENCE TABLE UPDATED!';
    RAISE NOTICE '=====================================================';
    RAISE NOTICE 'Changes:';
    RAISE NOTICE '1. Updated professional_experience table with new structure';
    RAISE NOTICE '   - post_mbbs_experience (replaces years_of_experience)';
    RAISE NOTICE '   - post_pg_experience (new field)';
    RAISE NOTICE '   - post_super_specialty_experience (new field)';
    RAISE NOTICE '   - current_primary_hospital (JSONB with roleType, roleDesignation, etc.)';
    RAISE NOTICE '   - other_affiliations (JSONB array with full structure)';
    RAISE NOTICE '   - Removed clinical_privileges (no longer needed)';
    RAISE NOTICE '2. Removed documents table (documents now in other sections)';
    RAISE NOTICE '=====================================================';
END $$;

