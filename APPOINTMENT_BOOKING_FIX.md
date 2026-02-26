# Appointment Booking Schema Fix

## Problem
The appointment booking was failing with error: `Could not find the 'Doc_Hos_id' column of 'appointment' in the schema cache`

This was due to:
1. Mixed case column names (Doc_Hos_id vs doc_hos_id)
2. Missing proper relationships between tables
3. Schema cache lookup issues with PostgreSQL case sensitivity

## Solution
Fixed the proper relationships:
- **appointment** → **doc_hosp** (via `Doc_Hos_id`) → **doctor** & **hospital**
- **appointment** → **patient** (via `pid`)
- Removed `hos_id` from appointment table (hospital comes from doc_hosp)

## Steps to Fix

### 1. Run Database Migration
Execute the migration file in Supabase SQL Editor:

```sql
-- File: migrations/030_fix_appointment_relationships.sql
```

This will:
- Remove `hos_id` column from `appointment` table (if it exists)
- Ensure `Doc_Hos_id` column exists with proper foreign key to `doc_hosp`
- Ensure `pid` column exists (lowercase) with proper foreign key to `patient`
- Create default PiHealth hospital if it doesn't exist
- Create necessary indexes
- Ensure `doc_hosp` table has `created_at` column

### 2. Verify Schema
After running the migration, verify in Supabase:
- `appointment` table has `Doc_Hos_id` column (UUID, nullable, references doc_hosp)
- `appointment` table has `pid` column (UUID, references patient)
- `doc_hosp` table exists and links doctors to hospitals
- `hospital` table has a "PiHealth Hospital" entry
- Foreign key constraints are properly set up

### 3. Code Changes Made

#### API Endpoint (`app/api/appointments/book/route.ts`)
- ✅ Uses `pid` (lowercase) and `Doc_Hos_id` columns
- ✅ Automatically finds/creates PiHealth hospital
- ✅ Creates/finds `doc_hosp` relationship (doctor + hospital)
- ✅ Properly connects appointment → doc_hosp → doctor & hospital
- ✅ Better error handling with detailed messages

#### Library (`lib/patient-appointments.ts`)
- ✅ Updated to use `Doc_Hos_id` (proper case)
- ✅ Fallback logic for uppercase/lowercase columns (backward compatibility)
- ✅ Proper booking flow: creates doc_hosp relationship first, then appointment
- ✅ Fetches appointments with joined doctor and hospital data via doc_hosp
- ✅ Updated interface to include doc_hosp relationship data

#### Frontend (`components/AppointmentBookingModal.tsx`)
- ✅ Always sends `hospitalId: null` (uses default)
- ✅ Shows "PiHealth Hospital" as default (non-editable)
- ✅ Removed hospital selection dropdown

#### Patient Appointments Page
- ✅ Updated to handle lowercase column names
- ✅ Shows hospital name from joined data
- ✅ Fallback to "PiHealth Hospital" if not found

### 4. Test the Fix

1. **Book an Appointment:**
   - Go to `/doctors`
   - Click on a doctor
   - Click "Book Appointment"
   - Fill in date/time and notes
   - Submit

2. **Verify in Database:**
   ```sql
   SELECT ap_no, pid, "Doc_Hos_id", appointment_datetime, status, notes 
   FROM appointment 
   ORDER BY created_at DESC 
   LIMIT 1;
   ```
   - Should show `Doc_Hos_id` populated (references doc_hosp)
   - Should show `pid` populated with patient UUID
   
   ```sql
   -- Verify doc_hosp relationship
   SELECT dh."Doc_Hos_id", dh."Doc_id", dh."Hos_id", 
          d.full_name as doctor_name, h.name as hospital_name
   FROM doc_hosp dh
   LEFT JOIN doctor d ON dh."Doc_id" = d."Doc_id"
   LEFT JOIN hospital h ON dh."Hos_id" = h."Hos_id"
   ORDER BY dh.created_at DESC
   LIMIT 1;
   ```
   - Should show doctor and hospital properly linked

3. **Check Patient Appointments Page:**
   - Go to `/patient/appointments`
   - Should see the newly booked appointment
   - Should show "PiHealth Hospital" as the hospital

### 5. Expected Behavior

✅ **Before Fix:**
- Error: `Could not find the 'Doc_Hos_id' column`
- Booking fails

✅ **After Fix:**
- Booking succeeds
- `doc_hosp` relationship created/found (doctor + PiHealth hospital)
- Appointment created with `Doc_Hos_id` = doc_hosp relationship ID
- Appointment created with `pid` = patient ID
- Appointment appears in patient's appointments list with doctor and hospital info
- No console errors

## Notes

- **Proper Relationships:**
  - `appointment.Doc_Hos_id` → `doc_hosp.Doc_Hos_id`
  - `doc_hosp.Doc_id` → `doctor.Doc_id`
  - `doc_hosp.Hos_id` → `hospital.Hos_id`
  - `appointment.pid` → `patient.pid`

- All new appointments automatically create/find the `doc_hosp` relationship
- Default PiHealth hospital is used if no hospital is specified
- The code includes fallback logic to handle both lowercase and uppercase column names during transition
- Doctor and hospital information is fetched via the `doc_hosp` join

## Troubleshooting

If you still see errors:

1. **Check column names in Supabase:**
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'appointment';
   ```
   - Should see: `pid`, `Doc_Hos_id` (NOT `hos_id`)

2. **Verify foreign key constraints:**
   ```sql
   SELECT constraint_name, table_name, column_name
   FROM information_schema.key_column_usage
   WHERE table_name = 'appointment';
   ```

3. **Verify doc_hosp table exists:**
   ```sql
   SELECT * FROM doc_hosp LIMIT 1;
   ```

4. **Verify PiHealth hospital exists:**
   ```sql
   SELECT Hos_id, name FROM hospital WHERE name ILIKE '%pihealth%';
   ```

5. **Check appointment table structure:**
   ```sql
   \d appointment
   ```

6. **Clear Supabase schema cache:**
   - Sometimes Supabase caches schema. Try:
     - Wait a few minutes
     - Restart your dev server
     - Check Supabase dashboard for schema updates

