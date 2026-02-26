# Authentication Debug Checklist

## Issue Analysis
- ✅ Supabase Auth is working (confirmation email sent)
- ❌ Patient record not created in database
- ❌ Login fails with "invalid credentials"
- ❌ UI shows conflicting messages

## Root Cause
The signup process creates a user in Supabase Auth but fails to create the corresponding patient record in our database due to RLS policies.

## Debug Steps

### 1. Check Supabase Auth Users
```sql
-- Run in Supabase SQL Editor
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 10;
```

### 2. Check Patient Table
```sql
-- Run in Supabase SQL Editor
SELECT * FROM patient ORDER BY created_at DESC LIMIT 10;
```

### 3. Check RLS Policies
```sql
-- Run in Supabase SQL Editor
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'patient';
```

### 4. Test Patient Insertion (as authenticated user)
```sql
-- This should work after user is logged in
INSERT INTO patient (Pid, full_name, contact_number) 
VALUES (auth.uid(), 'Test User', '1234567890');
```

## Common Issues & Solutions

### Issue 1: RLS Policy Blocks Patient Creation
**Problem**: RLS policy requires `auth.uid() = Pid` but user isn't authenticated during signup
**Solution**: Temporarily disable RLS or use service role key

### Issue 2: Supabase Auth vs Database Mismatch
**Problem**: User exists in auth.users but not in patient table
**Solution**: Create patient record after successful auth signup

### Issue 3: Password Hashing
**Problem**: Supabase handles password hashing automatically
**Solution**: No additional hashing needed

### Issue 4: JWT Validation
**Problem**: Using wrong JWT secret or validation logic
**Solution**: Use Supabase's built-in JWT validation

## Prisma Queries for Debugging

### Check User Existence
```typescript
const user = await prisma.patient.findUnique({
  where: { Pid: userId }
});
```

### Verify Password (Supabase handles this)
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password
});
```

## Fix Implementation

1. **Update signup process** to create patient record after auth success
2. **Add proper error handling** for database operations
3. **Use Supabase's auth state** to trigger patient creation
4. **Add debugging logs** to track the process
