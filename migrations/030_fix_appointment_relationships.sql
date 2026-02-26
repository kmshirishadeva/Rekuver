-- Fix appointment table to use proper relationships with lowercase naming
-- appointment -> doc_hosp (via doc_hos_id) -> doctor & hospital
-- appointment -> patient (via pid)

-- Step 1: Remove hos_id column if it exists (should come from doc_hosp)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'hos_id'
    ) THEN
        ALTER TABLE appointment DROP COLUMN hos_id;
        RAISE NOTICE 'Removed hos_id column from appointment table';
    ELSE
        RAISE NOTICE 'hos_id column does not exist in appointment table';
    END IF;
END $$;

-- Step 2: Standardize doc_hos_id column (lowercase) and ensure foreign key
DO $$
DECLARE
    doc_hosp_pk TEXT;
BEGIN
    -- Check if doc_hos_id exists (lowercase)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'doc_hos_id'
    ) THEN
        -- Check if Doc_Hos_id exists (uppercase) and rename it
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'appointment' AND column_name = 'Doc_Hos_id'
        ) THEN
            ALTER TABLE appointment RENAME COLUMN "Doc_Hos_id" TO doc_hos_id;
            RAISE NOTICE 'Renamed Doc_Hos_id to doc_hos_id in appointment table';
        ELSE
            -- Add doc_hos_id column
            ALTER TABLE appointment ADD COLUMN doc_hos_id UUID;
            RAISE NOTICE 'Added doc_hos_id column to appointment table';
        END IF;
    ELSE
        RAISE NOTICE 'doc_hos_id column already exists in appointment table';
    END IF;
    
    -- Ensure foreign key constraint exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doc_hosp') THEN
        -- Drop old constraint if exists with different name
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'appointment_doc_hos_id_fkey' 
            AND table_name = 'appointment'
        ) THEN
            ALTER TABLE appointment DROP CONSTRAINT appointment_doc_hos_id_fkey;
        END IF;
        
        -- Get actual primary key column name from doc_hosp
        SELECT column_name INTO doc_hosp_pk
        FROM information_schema.columns
        WHERE table_name = 'doc_hosp' 
        AND (column_name = 'doc_hos_id' OR column_name = 'Doc_Hos_id')
        LIMIT 1;
        
        -- Add foreign key constraint (handle both case variations in doc_hosp)
        IF doc_hosp_pk IS NOT NULL THEN
            BEGIN
                EXECUTE format('ALTER TABLE appointment ADD CONSTRAINT appointment_doc_hos_id_fkey FOREIGN KEY (doc_hos_id) REFERENCES doc_hosp(%I) ON DELETE SET NULL', doc_hosp_pk);
                RAISE NOTICE 'Added foreign key constraint: appointment.doc_hos_id -> doc_hosp.%', doc_hosp_pk;
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Could not add foreign key constraint: %', SQLERRM;
            END;
        ELSE
            RAISE WARNING 'Could not determine doc_hosp primary key column name';
        END IF;
    ELSE
        RAISE WARNING 'doc_hosp table does not exist, cannot add foreign key constraint';
    END IF;
END $$;

-- Step 3a: Standardize ap_no column (primary key) to lowercase
DO $$
BEGIN
    -- Check if ap_no exists (lowercase)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'ap_no'
    ) THEN
        -- Check if Ap_no exists (uppercase) and rename it
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'appointment' AND column_name = 'Ap_no'
        ) THEN
            -- Note: Renaming primary key requires dropping and recreating constraints
            -- For now, we'll work with both names in the code
            RAISE NOTICE 'Ap_no exists but ap_no does not. Code will handle both variations.';
        ELSE
            RAISE NOTICE 'Neither ap_no nor Ap_no found. Table may need primary key.';
        END IF;
    ELSE
        RAISE NOTICE 'ap_no column already exists in appointment table';
    END IF;
END $$;

-- Step 3b: Ensure pid column exists (lowercase) and has proper foreign key to patient
DO $$
BEGIN
    -- Check if pid exists (lowercase)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointment' AND column_name = 'pid'
    ) THEN
        -- Check if Pid exists (uppercase) and rename it
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'appointment' AND column_name = 'Pid'
        ) THEN
            ALTER TABLE appointment RENAME COLUMN "Pid" TO pid;
            RAISE NOTICE 'Renamed Pid to pid in appointment table';
        ELSE
            -- Add pid column
            ALTER TABLE appointment ADD COLUMN pid UUID;
            RAISE NOTICE 'Added pid column to appointment table';
        END IF;
    ELSE
        RAISE NOTICE 'pid column already exists in appointment table';
    END IF;
    
    -- Ensure foreign key constraint exists for pid -> patient
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'patient') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'appointment_pid_fkey' 
            AND table_name = 'appointment'
        ) THEN
            BEGIN
                ALTER TABLE appointment 
                ADD CONSTRAINT appointment_pid_fkey 
                FOREIGN KEY (pid) REFERENCES patient(pid) ON DELETE CASCADE;
                RAISE NOTICE 'Added foreign key constraint: appointment.pid -> patient.pid';
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Could not add foreign key constraint: %', SQLERRM;
            END;
        ELSE
            RAISE NOTICE 'Foreign key constraint appointment_pid_fkey already exists';
        END IF;
    ELSE
        RAISE WARNING 'patient table does not exist, cannot add foreign key constraint';
    END IF;
END $$;

-- Step 4: Standardize doc_hosp table columns to lowercase
-- Note: Foreign keys will reference parent table columns (may be uppercase)
DO $$
DECLARE
    doctor_pk TEXT;
    hospital_pk TEXT;
BEGIN
    -- Get actual primary key column names from parent tables
    SELECT column_name INTO doctor_pk
    FROM information_schema.columns
    WHERE table_name = 'doctor' 
    AND (column_name = 'doc_id' OR column_name = 'Doc_id')
    LIMIT 1;
    
    SELECT column_name INTO hospital_pk
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'hos_id' OR column_name = 'Hos_id')
    LIMIT 1;
    
    -- Rename Doc_Hos_id to doc_hos_id if needed
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'Doc_Hos_id'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'doc_hos_id'
    ) THEN
        ALTER TABLE doc_hosp RENAME COLUMN "Doc_Hos_id" TO doc_hos_id;
        RAISE NOTICE 'Renamed Doc_Hos_id to doc_hos_id in doc_hosp table';
    END IF;
    
    -- Rename Doc_id to doc_id if needed (but keep FK reference to parent)
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'Doc_id'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'doc_id'
    ) THEN
        -- Drop FK constraint first if exists
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name LIKE '%doc_id%' AND table_name = 'doc_hosp'
        ) THEN
            ALTER TABLE doc_hosp DROP CONSTRAINT IF EXISTS doc_hosp_doc_id_fkey;
        END IF;
        ALTER TABLE doc_hosp RENAME COLUMN "Doc_id" TO doc_id;
        -- Re-add FK constraint with proper reference
        IF doctor_pk IS NOT NULL THEN
            EXECUTE format('ALTER TABLE doc_hosp ADD CONSTRAINT doc_hosp_doc_id_fkey FOREIGN KEY (doc_id) REFERENCES doctor(%I) ON DELETE CASCADE', doctor_pk);
        END IF;
        RAISE NOTICE 'Renamed Doc_id to doc_id in doc_hosp table';
    END IF;
    
    -- Rename Hos_id to hos_id if needed (but keep FK reference to parent)
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'Hos_id'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'hos_id'
    ) THEN
        -- Drop FK constraint first if exists
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name LIKE '%hos_id%' AND table_name = 'doc_hosp'
        ) THEN
            ALTER TABLE doc_hosp DROP CONSTRAINT IF EXISTS doc_hosp_hos_id_fkey;
        END IF;
        ALTER TABLE doc_hosp RENAME COLUMN "Hos_id" TO hos_id;
        -- Re-add FK constraint with proper reference
        IF hospital_pk IS NOT NULL THEN
            EXECUTE format('ALTER TABLE doc_hosp ADD CONSTRAINT doc_hosp_hos_id_fkey FOREIGN KEY (hos_id) REFERENCES hospital(%I) ON DELETE CASCADE', hospital_pk);
        END IF;
        RAISE NOTICE 'Renamed Hos_id to hos_id in doc_hosp table';
    END IF;
    
    -- Ensure created_at exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE doc_hosp ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added created_at column to doc_hosp table';
    END IF;
    
    -- Ensure doc_id column exists in doc_hosp (if it doesn't exist at all)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' 
        AND (column_name = 'doc_id' OR column_name = 'Doc_id')
    ) THEN
        IF doctor_pk IS NOT NULL THEN
            EXECUTE format('ALTER TABLE doc_hosp ADD COLUMN doc_id UUID REFERENCES doctor(%I) ON DELETE CASCADE', doctor_pk);
            RAISE NOTICE 'Added doc_id column to doc_hosp table with foreign key to doctor';
        ELSE
            ALTER TABLE doc_hosp ADD COLUMN doc_id UUID;
            RAISE NOTICE 'Added doc_id column to doc_hosp table (FK will be added later)';
        END IF;
    END IF;
    
    -- Ensure hos_id column exists in doc_hosp (if it doesn't exist at all)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doc_hosp' 
        AND (column_name = 'hos_id' OR column_name = 'Hos_id')
    ) THEN
        IF hospital_pk IS NOT NULL THEN
            EXECUTE format('ALTER TABLE doc_hosp ADD COLUMN hos_id UUID REFERENCES hospital(%I) ON DELETE CASCADE', hospital_pk);
            RAISE NOTICE 'Added hos_id column to doc_hosp table with foreign key to hospital';
        ELSE
            ALTER TABLE doc_hosp ADD COLUMN hos_id UUID;
            RAISE NOTICE 'Added hos_id column to doc_hosp table (FK will be added later)';
        END IF;
    END IF;
    
    -- Ensure foreign key constraint exists for doc_id -> doctor (even if column already exists)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'doc_hosp_doc_id_fkey' 
            AND table_name = 'doc_hosp'
        ) THEN
            IF doctor_pk IS NOT NULL THEN
                BEGIN
                    EXECUTE format('ALTER TABLE doc_hosp ADD CONSTRAINT doc_hosp_doc_id_fkey FOREIGN KEY (doc_id) REFERENCES doctor(%I) ON DELETE CASCADE', doctor_pk);
                    RAISE NOTICE 'Added foreign key constraint: doc_hosp.doc_id -> doctor.%', doctor_pk;
                EXCEPTION WHEN OTHERS THEN
                    RAISE NOTICE 'Could not add foreign key constraint for doc_id: %', SQLERRM;
                END;
            END IF;
        ELSE
            RAISE NOTICE 'Foreign key constraint doc_hosp_doc_id_fkey already exists';
        END IF;
    END IF;
    
    -- Ensure foreign key constraint exists for hos_id -> hospital (even if column already exists)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'hospital') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'doc_hosp_hos_id_fkey' 
            AND table_name = 'doc_hosp'
        ) THEN
            IF hospital_pk IS NOT NULL THEN
                BEGIN
                    EXECUTE format('ALTER TABLE doc_hosp ADD CONSTRAINT doc_hosp_hos_id_fkey FOREIGN KEY (hos_id) REFERENCES hospital(%I) ON DELETE CASCADE', hospital_pk);
                    RAISE NOTICE 'Added foreign key constraint: doc_hosp.hos_id -> hospital.%', hospital_pk;
                EXCEPTION WHEN OTHERS THEN
                    RAISE NOTICE 'Could not add foreign key constraint for hos_id: %', SQLERRM;
                END;
            END IF;
        ELSE
            RAISE NOTICE 'Foreign key constraint doc_hosp_hos_id_fkey already exists';
        END IF;
    END IF;
END $$;

-- Step 5: Create or get default PiHealth hospital (MANDATORY)
-- This function ensures PiHealth hospital always exists
DO $$
DECLARE
    pihealth_hos_id UUID;
    col_name TEXT;
    hospital_exists BOOLEAN := FALSE;
    hospital_record RECORD;
BEGIN
    -- Check if hospital table exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'hospital') THEN
        RAISE WARNING 'Hospital table does not exist. Please create it first.';
        RETURN;
    END IF;
    
    -- Determine the actual primary key column name (check what actually exists)
    SELECT column_name INTO col_name
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'hos_id' OR column_name = 'Hos_id')
    LIMIT 1;
    
    -- Check if PiHealth hospital exists (try multiple column name variations)
    IF col_name = 'hos_id' THEN
        SELECT hos_id INTO pihealth_hos_id
        FROM hospital
        WHERE LOWER(name) LIKE '%pihealth%' OR LOWER(name) LIKE '%pi health%'
        LIMIT 1;
        hospital_exists := (pihealth_hos_id IS NOT NULL);
    ELSIF col_name = 'Hos_id' THEN
        SELECT "Hos_id" INTO pihealth_hos_id
        FROM hospital
        WHERE LOWER(name) LIKE '%pihealth%' OR LOWER(name) LIKE '%pi health%'
        LIMIT 1;
        hospital_exists := (pihealth_hos_id IS NOT NULL);
    ELSE
        -- Try to find hospital using dynamic query
        BEGIN
            -- Try with hos_id (lowercase)
            EXECUTE 'SELECT hos_id FROM hospital WHERE LOWER(name) LIKE ''%pihealth%'' OR LOWER(name) LIKE ''%pi health%'' LIMIT 1' INTO pihealth_hos_id;
            hospital_exists := (pihealth_hos_id IS NOT NULL);
        EXCEPTION WHEN OTHERS THEN
            BEGIN
                -- Try with Hos_id (uppercase)
                EXECUTE 'SELECT "Hos_id" FROM hospital WHERE LOWER(name) LIKE ''%pihealth%'' OR LOWER(name) LIKE ''%pi health%'' LIMIT 1' INTO pihealth_hos_id;
                hospital_exists := (pihealth_hos_id IS NOT NULL);
            EXCEPTION WHEN OTHERS THEN
                RAISE NOTICE 'Could not query hospital table: %', SQLERRM;
            END;
        END;
    END IF;
    
    -- If not found, create it with all default values
    IF NOT hospital_exists THEN
        -- Try insert without specifying PK (let DB handle it)
        BEGIN
            INSERT INTO hospital (name, city, address, created_at)
            VALUES (
                'PiHealth Hospital', 
                'Default City',
                'Default Address',
                NOW()
            )
            RETURNING * INTO hospital_record;
            
            -- Extract ID from the record
            IF col_name = 'hos_id' THEN
                pihealth_hos_id := hospital_record.hos_id;
            ELSIF col_name = 'Hos_id' THEN
                pihealth_hos_id := hospital_record."Hos_id";
            ELSE
                -- Try to get it dynamically
                BEGIN
                    EXECUTE 'SELECT hos_id FROM hospital WHERE name = ''PiHealth Hospital'' LIMIT 1' INTO pihealth_hos_id;
                EXCEPTION WHEN OTHERS THEN
                    BEGIN
                        EXECUTE 'SELECT "Hos_id" FROM hospital WHERE name = ''PiHealth Hospital'' LIMIT 1' INTO pihealth_hos_id;
                    EXCEPTION WHEN OTHERS THEN
                        RAISE NOTICE 'Could not extract hospital ID: %', SQLERRM;
                    END;
                END;
            END IF;
            
            RAISE NOTICE 'Created default PiHealth hospital with ID: %', pihealth_hos_id;
        EXCEPTION WHEN OTHERS THEN
            -- If that fails, try minimal insert
            BEGIN
                INSERT INTO hospital (name, city)
                VALUES (
                    'PiHealth Hospital', 
                    'Default City'
                )
                RETURNING * INTO hospital_record;
                
                -- Extract ID from the record
                IF col_name = 'hos_id' THEN
                    pihealth_hos_id := hospital_record.hos_id;
                ELSIF col_name = 'Hos_id' THEN
                    pihealth_hos_id := hospital_record."Hos_id";
                ELSE
                    BEGIN
                        EXECUTE 'SELECT hos_id FROM hospital WHERE name = ''PiHealth Hospital'' LIMIT 1' INTO pihealth_hos_id;
                    EXCEPTION WHEN OTHERS THEN
                        BEGIN
                            EXECUTE 'SELECT "Hos_id" FROM hospital WHERE name = ''PiHealth Hospital'' LIMIT 1' INTO pihealth_hos_id;
                        EXCEPTION WHEN OTHERS THEN
                            RAISE NOTICE 'Could not extract hospital ID: %', SQLERRM;
                        END;
                    END;
                END IF;
                
                RAISE NOTICE 'Created default PiHealth hospital (minimal) with ID: %', pihealth_hos_id;
            EXCEPTION WHEN OTHERS THEN
                RAISE WARNING 'Could not create default PiHealth hospital: %', SQLERRM;
            END;
        END;
    ELSE
        RAISE NOTICE 'Found existing PiHealth hospital with ID: %', pihealth_hos_id;
    END IF;
END $$;

-- Step 6: Create indexes for performance (using lowercase)
CREATE INDEX IF NOT EXISTS idx_appointment_doc_hos_id ON appointment(doc_hos_id);
CREATE INDEX IF NOT EXISTS idx_appointment_pid ON appointment(pid);
CREATE INDEX IF NOT EXISTS idx_appointment_datetime ON appointment(appointment_datetime);
CREATE INDEX IF NOT EXISTS idx_doc_hosp_doc_id ON doc_hosp(doc_id);
CREATE INDEX IF NOT EXISTS idx_doc_hosp_hos_id ON doc_hosp(hos_id);
