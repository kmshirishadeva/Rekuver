# Supabase Setup Guide

## The "Failed to fetch" Error

This error occurs because Supabase is not properly configured. You need to set up your environment variables.

## Quick Fix

1. **Create a `.env.local` file** in your project root (same level as `package.json`)

2. **Add your Supabase credentials** to the file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## How to Get Your Supabase Credentials

1. Go to [supabase.com](https://supabase.com)
2. Sign in to your account
3. Select your project (or create a new one)
4. Go to **Settings** → **API**
5. Copy the following values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API keys** → `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Example `.env.local` file

```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NjQzOTYwMCwiZXhwIjoxOTYyMDE1NjAwfQ.example-key-here
```

## After Setting Up

1. **Restart your development server**:
   ```bash
   npm run dev
   ```

2. **Check the console** - you should see:
   ```
   Supabase Configuration Check:
   NEXT_PUBLIC_SUPABASE_URL: https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY: Set
   ```

3. **Try signing in again** - the error should be resolved!

## Troubleshooting

- **Still getting errors?** Check that your Supabase project is active and not paused
- **Wrong credentials?** Double-check the URL and key from your Supabase dashboard
- **Network issues?** Ensure you have a stable internet connection

## Security Note

- Never commit your `.env.local` file to version control
- The `.env.local` file is already in `.gitignore` to prevent accidental commits
