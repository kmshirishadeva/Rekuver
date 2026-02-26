# How to Set Up SUPABASE_SERVICE_ROLE_KEY

## Why You Need This

The service role key is required for admin operations like:
- Creating appointments
- Creating doctor-hospital relationships
- Bypassing Row Level Security (RLS) policies

Without it, you'll get RLS policy violation errors.

## Step-by-Step Instructions

### Step 1: Get Your Service Role Key

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Scroll down to find the **service_role** key (it's labeled as "secret")
5. Click the **eye icon** to reveal it
6. **Copy the entire key** (it's a long string starting with `eyJ...`)

### Step 2: Add to .env.local

1. Open your `.env.local` file in the project root
2. Add this line (replace with your actual key):

```env
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNDk2ODg2MywiZXhwIjoyMDUwNTQ0ODYzfQ.YOUR_ACTUAL_KEY_HERE
```

**⚠️ IMPORTANT:**
- Do NOT use `NEXT_PUBLIC_` prefix
- Do NOT commit this file to git (it should be in `.gitignore`)
- Keep this key secret - it has admin access to your database

### Step 3: Restart Dev Server

After adding the key, restart your development server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Verify It's Working

Check your server console. You should see:
- ✅ No error messages about missing service role key
- ✅ Successful appointment bookings

## Troubleshooting

### Still Getting Errors?

1. **Check the key is correct:**
   - Make sure you copied the entire key (it's very long)
   - Make sure there are no extra spaces or line breaks
   - The key should start with `eyJ`

2. **Verify .env.local location:**
   - The file should be in the project root: `rekuver-app/.env.local`
   - Not in a subdirectory

3. **Check file format:**
   ```env
   # Correct format:
   SUPABASE_SERVICE_ROLE_KEY=your-key-here
   
   # Wrong formats:
   SUPABASE_SERVICE_ROLE_KEY = your-key-here  # No spaces around =
   NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=...  # Don't use NEXT_PUBLIC_ prefix
   ```

4. **Restart the server:**
   - Environment variables are loaded when the server starts
   - You must restart after adding/changing them

## Security Note

The service role key has full admin access to your database. Never:
- Commit it to git
- Share it publicly
- Use it in client-side code
- Expose it in browser console

It should ONLY be used in server-side API routes (like `/api/appointments/book`).

