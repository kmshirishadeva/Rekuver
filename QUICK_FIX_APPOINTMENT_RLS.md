# Quick Fix for Appointment RLS Error

## Problem
Getting error: "new row violates row-level security policy for table 'appointment'"

## Root Cause
The API is either:
1. Not using the service role key (most likely)
2. RLS policies are too restrictive

## Solution

### Step 1: Add Service Role Key to .env.local

Open your `.env.local` file and add:

```env
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**Where to find it:**
- Go to Supabase Dashboard
- Settings → API
- Copy the `service_role` key (secret) - NOT the anon key

**IMPORTANT:** Do NOT use `NEXT_PUBLIC_` prefix for this key!

### Step 2: Run the RLS Migration

Run this SQL in Supabase SQL Editor:

```sql
-- Drop all existing policies
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'appointment'
    ) LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON appointment', r.policyname);
    END LOOP;
END $$;

-- Create permissive INSERT policy
CREATE POLICY "Allow all appointment inserts" 
ON appointment 
FOR INSERT 
WITH CHECK (true);

-- Create SELECT policy (patients see own appointments)
CREATE POLICY "Patients can view own appointments" 
ON appointment 
FOR SELECT 
USING (auth.uid()::text = pid::text);

-- Create UPDATE policy (patients update own appointments)
CREATE POLICY "Patients can update own appointments" 
ON appointment 
FOR UPDATE 
USING (auth.uid()::text = pid::text)
WITH CHECK (auth.uid()::text = pid::text);
```

### Step 3: Restart Dev Server

After adding the service role key, restart your dev server:

```bash
npm run dev
```

### Step 4: Test

Try booking an appointment again. It should work now.

## Alternative: Temporarily Disable RLS (Testing Only)

If you need a quick test, you can temporarily disable RLS:

```sql
ALTER TABLE appointment DISABLE ROW LEVEL SECURITY;
```

**⚠️ WARNING:** Only use this for testing. Re-enable RLS in production!

## Verify Service Role Key is Working

Check your server console logs. You should see:
- ✅ "Using service role key - RLS will be bypassed" (if key is set)
- ❌ "SUPABASE_SERVICE_ROLE_KEY is not set" (if key is missing)

If you see the error, the service role key is not configured correctly.

