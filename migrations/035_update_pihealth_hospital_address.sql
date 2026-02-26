-- Migration: Update Pi Health Hospital with proper address and details
-- Based on https://www.pihealthcancerhospital.com/
-- Hospital: Pi Health Cancer Hospital, Gachibowli, Hyderabad

-- Step 1: Update or create Pi Health Hospital with complete information
DO $$
DECLARE
    pihealth_hos_id UUID;
    hos_id_col TEXT;
    name_col TEXT;
    address_col TEXT;
    city_col TEXT;
    phone_col TEXT;
    email_col TEXT;
BEGIN
    -- Determine actual column names in hospital table
    SELECT column_name INTO hos_id_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'hos_id' OR column_name = 'Hos_id')
    LIMIT 1;
    
    SELECT column_name INTO name_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'name' OR column_name = 'Name')
    LIMIT 1;
    
    SELECT column_name INTO address_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'address' OR column_name = 'Address')
    LIMIT 1;
    
    SELECT column_name INTO city_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'city' OR column_name = 'City')
    LIMIT 1;
    
    SELECT column_name INTO phone_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'phone_number' OR column_name = 'phone' OR column_name = 'Phone')
    LIMIT 1;
    
    SELECT column_name INTO email_col
    FROM information_schema.columns
    WHERE table_name = 'hospital' 
    AND (column_name = 'email' OR column_name = 'Email')
    LIMIT 1;
    
    -- Find existing Pi Health hospital
    IF hos_id_col = 'hos_id' THEN
        SELECT hos_id INTO pihealth_hos_id
        FROM hospital
        WHERE LOWER(name) LIKE '%pihealth%' OR LOWER(name) LIKE '%pi health%'
        LIMIT 1;
    ELSIF hos_id_col = 'Hos_id' THEN
        SELECT "Hos_id" INTO pihealth_hos_id
        FROM hospital
        WHERE LOWER(name) LIKE '%pihealth%' OR LOWER(name) LIKE '%pi health%'
        LIMIT 1;
    END IF;
    
    -- Update or insert hospital
    IF pihealth_hos_id IS NOT NULL THEN
        -- Update existing hospital
        IF hos_id_col = 'hos_id' THEN
            EXECUTE format('UPDATE hospital SET 
                %I = %L,
                %I = %L,
                %I = %L
                WHERE hos_id = %L',
                COALESCE(name_col, 'name'), 'Pi Health Cancer Hospital',
                COALESCE(city_col, 'city'), 'Hyderabad',
                COALESCE(address_col, 'address'), 'Plot No. 12-13-339, Survey No. 12, Gachibowli, Hyderabad, Telangana 500032, India',
                pihealth_hos_id
            );
            
            -- Update phone if column exists
            IF phone_col IS NOT NULL THEN
                EXECUTE format('UPDATE hospital SET %I = %L WHERE hos_id = %L',
                    phone_col, '+91 92814 48102', pihealth_hos_id
                );
            END IF;
            
            -- Update email if column exists
            IF email_col IS NOT NULL THEN
                EXECUTE format('UPDATE hospital SET %I = %L WHERE hos_id = %L',
                    email_col, '[email protected]', pihealth_hos_id
                );
            END IF;
        ELSE
            EXECUTE format('UPDATE hospital SET 
                %I = %L,
                %I = %L,
                %I = %L
                WHERE "Hos_id" = %L',
                COALESCE(name_col, 'name'), 'Pi Health Cancer Hospital',
                COALESCE(city_col, 'city'), 'Hyderabad',
                COALESCE(address_col, 'address'), 'Plot No. 12-13-339, Survey No. 12, Gachibowli, Hyderabad, Telangana 500032, India',
                pihealth_hos_id
            );
            
            -- Update phone if column exists
            IF phone_col IS NOT NULL THEN
                EXECUTE format('UPDATE hospital SET %I = %L WHERE "Hos_id" = %L',
                    phone_col, '+91 92814 48102', pihealth_hos_id
                );
            END IF;
            
            -- Update email if column exists
            IF email_col IS NOT NULL THEN
                EXECUTE format('UPDATE hospital SET %I = %L WHERE "Hos_id" = %L',
                    email_col, '[email protected]', pihealth_hos_id
                );
            END IF;
        END IF;
        
        RAISE NOTICE 'Updated Pi Health Cancer Hospital with ID: %', pihealth_hos_id;
    ELSE
        -- Create new hospital
        IF hos_id_col = 'hos_id' THEN
            INSERT INTO hospital (hos_id, name, city, address)
            VALUES (gen_random_uuid(), 'Pi Health Cancer Hospital', 'Hyderabad', 'Plot No. 12-13-339, Survey No. 12, Gachibowli, Hyderabad, Telangana 500032, India')
            RETURNING hos_id INTO pihealth_hos_id;
        ELSE
            INSERT INTO hospital ("Hos_id", name, city, address)
            VALUES (gen_random_uuid(), 'Pi Health Cancer Hospital', 'Hyderabad', 'Plot No. 12-13-339, Survey No. 12, Gachibowli, Hyderabad, Telangana 500032, India')
            RETURNING "Hos_id" INTO pihealth_hos_id;
        END IF;
        
        RAISE NOTICE 'Created Pi Health Cancer Hospital with ID: %', pihealth_hos_id;
    END IF;
END $$;

-- Step 2: Add comment for documentation
COMMENT ON TABLE hospital IS 'Hospital information including Pi Health Cancer Hospital in Gachibowli, Hyderabad';

