# Doctor Table Setup Instructions

## The Issue
The doctor signup is failing because the `doctor` table doesn't exist in your database yet. The migration files need to be run first.

## Quick Solution

### Option 1: Run the Quick Migration Script
```bash
# Navigate to your project directory
cd rekuver-app

# Install dependencies if not already done
npm install

# Run the migration script
node scripts/run-doctor-migration.js
```

### Option 2: Manual SQL Execution
If the script doesn't work, you can run the SQL manually in your Supabase dashboard:

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `scripts/create-doctor-table-quick.sql`
4. Execute the SQL

### Option 3: Use Supabase CLI
```bash
# If you have Supabase CLI installed
supabase db reset
# or
supabase migration up
```

## What the Migration Does

The migration creates a `doctor` table with these columns:
- `Doc_id` (UUID, Primary Key)
- `full_name` (VARCHAR)
- `regno` (VARCHAR, Unique)
- `email` (VARCHAR, Unique)
- `phone_number` (VARCHAR)
- `password` (VARCHAR)
- `created_at` (TIMESTAMP)

## After Running the Migration

1. The doctor signup should work properly
2. You can test by filling out the signup form
3. The onboarding flow will work as expected

## Troubleshooting

If you still get errors:
1. Check your `.env.local` file has the correct Supabase credentials
2. Ensure your Supabase project is active
3. Verify the table was created by checking the Supabase dashboard
4. Check the browser console for more detailed error messages

## Next Steps

Once the basic table is created, you can run the full migration (`005_adjust_doctor_table_structure.sql`) to add additional columns and constraints.
