# Doctor Photos Storage Policy Fix

## Error
```
new row violates row-level security policy
Bucket: "doctor-photos"
```

## Solution

The `doctor-photos` bucket needs an INSERT policy to allow doctors to upload their photos during onboarding.

### Quick Fix Steps:

1. **Go to Supabase Dashboard**
   - Navigate to: Storage → `doctor-photos` → Policies

2. **Create INSERT Policy**
   - Click "New Policy" → "For full customization"
   - Fill in:
     - **Policy Name:** `Doctors can upload their photos`
     - **Operations:** ✅ INSERT
     - **Roles:** `authenticated`
     - **Policy (USING expression):** Leave empty (not needed for INSERT)
     - **Policy (WITH CHECK expression):** 
       ```sql
       (bucket_id = 'doctor-photos'::text)
       ```
   - Click "Review" then "Save policy"

3. **Verify**
   - The policy should now allow authenticated users to upload to the `doctor-photos` bucket
   - Try uploading a doctor photo again

### Alternative: Make Bucket Public (Less Secure)

If you want anyone to upload (not recommended for production):
- Go to Storage → `doctor-photos` → Settings
- Toggle "Public bucket" to ON
- This removes the need for INSERT policies but makes the bucket accessible to everyone

### Full Policy Setup

For complete security, you can also add user-specific policies:

**WITH CHECK expression for user-specific uploads:**
```sql
(bucket_id = 'doctor-photos'::text) 
AND ((auth.uid())::text = (storage.foldername(name))[1])
```

This ensures doctors can only upload to their own folder (folder name = their user ID).

