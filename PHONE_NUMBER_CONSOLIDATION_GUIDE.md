# Phone Number Consolidation Guide

## Overview
This guide documents the consolidation of `contact_number` and `phone_number` fields into a single `phone_number` field with country code support.

## Changes Made

### 1. Database Schema Changes
- **Migration**: `019_consolidate_phone_fields.sql`
  - Adds `country_code` column (default: '+91')
  - Migrates data from `contact_number` to `phone_number` where needed
  - Cleans existing phone numbers to ensure only 10 digits
  - Drops `contact_number` column
  - Adds index on `phone_number` for faster lookups

### 2. Patient Signup Page (`app/(auth)/signup/patient/page.tsx`)
- Added country code selector (default: +91 for India)
- Enforced 10-digit validation for phone number input
- Removed `contact_number` usage - only uses `phone_number`
- Stores phone number as 10 digits only in database
- Uses country code for Supabase authentication (e.g., +919876543210)

### 3. Patient Signin Page (`app/(auth)/signin/patient/page.tsx`)
- Enforced 10-digit validation for phone number input
- Uses default country code (+91) for Supabase authentication
- Validates phone number format before sending OTP

### 4. Helper Functions Updated
- **`lib/auth-helpers.ts`**: Updated `createPatientAfterSignup` to use `phone_number` and `country_code`
- **`lib/actions/auth.ts`**: Updated `createPatientRecord` to use `phone_number` and `country_code`
- **`lib/patient-onboarding-api.ts`**: Updated commented code to use new structure

## Phone Number Format

### Storage Format
- **Phone Number**: 10 digits only (e.g., "9876543210")
- **Country Code**: Stored separately (e.g., "+91")
- **Full Number for Auth**: Combined format (e.g., "+919876543210")

### Validation Rules
1. Phone number must be exactly 10 digits
2. Only numeric characters allowed
3. Non-digit characters are automatically stripped
4. Country code is selected from dropdown (default: +91)

## Migration Instructions

1. **Run the migration**:
   ```sql
   -- Execute the migration file
   psql -U your_user -d your_database -f migrations/019_consolidate_phone_fields.sql
   ```

2. **Verify the migration**:
   ```sql
   -- Check that contact_number column is removed
   SELECT column_name FROM information_schema.columns 
   WHERE table_name = 'patient' AND column_name = 'contact_number';
   -- Should return no rows

   -- Check that country_code column exists
   SELECT column_name FROM information_schema.columns 
   WHERE table_name = 'patient' AND column_name = 'country_code';
   -- Should return one row
   ```

## Benefits

1. **Consistency**: Single source of truth for phone numbers
2. **International Support**: Country code support for future international users
3. **Data Quality**: Enforced 10-digit format ensures clean data
4. **Simplified Code**: Removed duplicate field handling
5. **Better UX**: Clear country code selection and validation feedback

## Testing Checklist

- [ ] Sign up with 10-digit phone number
- [ ] Verify phone number validation rejects non-10-digit numbers
- [ ] Test sign in with phone number
- [ ] Verify OTP is sent to correct number format
- [ ] Test with different country codes
- [ ] Verify existing data is migrated correctly
- [ ] Check that `contact_number` column is removed from database

## Notes

- Default country code is +91 (India) - can be extended to support more countries
- Phone numbers are stored as text with 10 digits only
- For Supabase authentication, phone numbers are formatted as: `{country_code}{phone_number}`
- Emergency contact phone numbers are not affected by this change

