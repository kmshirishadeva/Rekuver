# Database Setup Instructions

## Step 1: Run the SQL Migration in Supabase

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard/project/whtmhltwbqctqvlyxgga/sql

2. **Open the SQL Editor** (click on "SQL Editor" in the left sidebar)

3. **Create a new query** and copy the entire contents of `supabase/migrations/001_initial_schema.sql`

4. **Paste the SQL** into the editor and click "Run"

## Step 2: Verify the Setup

After running the SQL migration, you can verify it worked by:

1. **Check Tables**: Go to "Table Editor" in Supabase dashboard
2. **Verify Tables**: You should see these tables:
   - hospital
   - doctor
   - doc_hosp
   - surgery
   - sug_doc_hos
   - patient
   - appointment
   - surgery_procedure

## Step 3: Add Sample Data

Once the database schema is set up, run this command to add sample data:

```bash
node scripts/setup-sample-data.js
```

## Step 4: Test the Application

1. **Homepage**: http://localhost:3000
2. **Surgeries Page**: http://localhost:3000/surgeries (should show surgery listings)
3. **Signup**: http://localhost:3000/signup
4. **Login**: http://localhost:3000/login
5. **Dashboard**: http://localhost:3000/dashboard (after login)

## What the SQL Migration Does

- Creates all 8 database tables with proper relationships
- Sets up Row Level Security (RLS) policies
- Creates performance indexes
- Enables proper data access controls

## Troubleshooting

If you get RLS policy errors, it means the SQL migration hasn't been run yet. The policies are designed to:
- Allow public read access to hospitals, doctors, and surgeries
- Restrict patient data to only the patient themselves
- Secure appointment and procedure data

Once you run the SQL migration, everything will work perfectly!
