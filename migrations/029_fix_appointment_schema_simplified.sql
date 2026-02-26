-- Fix appointment table schema to use lowercase columns and add hos_id directly
-- This simplifies the booking process by using a default hospital

-- Step 1: Add hos_id column to appointment table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'hos_id'
    ) THEN
        ALTER TABLE appointment ADD COLUMN hos_id UUID REFERENCES hospital(Hos_id) ON DELETE SET NULL;
        RAISE NOTICE 'Added hos_id column to appointment table';
    ELSE
        RAISE NOTICE 'hos_id column already exists in appointment table';
    END IF;
END $$;

-- Step 2: Ensure pid column exists (should already exist, but check)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'pid'
    ) THEN
        -- If pid doesn't exist but Pid does, rename it
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'appointment' AND column_name = 'Pid'
        ) THEN
            ALTER TABLE appointment RENAME COLUMN "Pid" TO pid;
            RAISE NOTICE 'Renamed Pid to pid in appointment table';
        ELSE
            ALTER TABLE appointment ADD COLUMN pid UUID REFERENCES patient(pid) ON DELETE CASCADE;
            RAISE NOTICE 'Added pid column to appointment table';
        END IF;
    ELSE
        RAISE NOTICE 'pid column already exists in appointment table';
    END IF;
END $$;

-- Step 3: Create or get default PiHealth hospital
DO $$
DECLARE
    pihealth_hos_id UUID;
BEGIN
    -- Check if PiHealth hospital exists
    SELECT Hos_id INTO pihealth_hos_id
    FROM hospital
    WHERE LOWER(name) LIKE '%pihealth%' OR LOWER(name) LIKE '%pi health%'
    LIMIT 1;
    
    -- If not found, create it
    IF pihealth_hos_id IS NULL THEN
        INSERT INTO hospital (Hos_id, name, city, created_at)
        VALUES (gen_random_uuid(), 'PiHealth Hospital', 'Default', NOW())
        RETURNING Hos_id INTO pihealth_hos_id;
        RAISE NOTICE 'Created default PiHealth hospital with ID: %', pihealth_hos_id;
    ELSE
        RAISE NOTICE 'Found existing PiHealth hospital with ID: %', pihealth_hos_id;
    END IF;
END $$;

-- Step 4: Create index on hos_id for performance
CREATE INDEX IF NOT EXISTS idx_appointment_hos_id ON appointment(hos_id);

-- Step 5: Create index on pid if it doesn't exist (may be named differently)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE tablename = 'appointment' AND indexname = 'idx_appointment_pid'
    ) THEN
        CREATE INDEX idx_appointment_pid ON appointment(pid);
        RAISE NOTICE 'Created index on appointment.pid';
    ELSE
        RAISE NOTICE 'Index on appointment.pid already exists';
    END IF;
END $$;

-- Note: We keep Doc_Hos_id column for backward compatibility but it's now optional
-- The new simplified flow uses hos_id directly

