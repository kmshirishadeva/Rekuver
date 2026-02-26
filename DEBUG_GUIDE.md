# 🔧 Doctor Signup & Onboarding Debugging Guide

## 🚨 **Current Issues**
1. **Regno not being stored** during signup
2. **Onboarding data not being saved** to database
3. **Redirect issues** after onboarding

## 🛠️ **Debugging Steps**

### **Step 1: Run Database Debug Script**
```sql
-- Copy and paste contents of scripts/debug-signup-onboarding.sql
-- This will test all database operations step by step
```

### **Step 2: Use Debug Versions**
Replace your current files with debug versions:

#### **For Signup Issues:**
```bash
# Backup current file
mv app/(auth)/signup/doctor/page.tsx app/(auth)/signup/doctor/page-backup.tsx

# Use debug version
mv app/(auth)/signup/doctor/page-debug.tsx app/(auth)/signup/doctor/page.tsx
```

#### **For Onboarding Issues:**
```bash
# Backup current file
mv app/(main)/doctor/onboarding/page.tsx app/(main)/doctor/onboarding/page-backup.tsx

# Use debug version
mv app/(main)/doctor/onboarding/page-debug.tsx app/(main)/doctor/onboarding/page.tsx
```

### **Step 3: Test with Debug Versions**
The debug versions will show:
- ✅ **Real-time debug information** in the UI
- ✅ **Step-by-step process tracking**
- ✅ **Detailed error messages**
- ✅ **Database operation results**

## 🔍 **What to Look For**

### **In Browser Console:**
- Check for JavaScript errors
- Look for Supabase connection issues
- Verify API calls are being made

### **In Debug UI:**
- Watch the debug info panel
- See exactly where the process fails
- Check if data is being sent correctly

### **In Network Tab:**
- Verify Supabase requests are being sent
- Check request payloads
- Look for error responses

## 🎯 **Common Issues & Solutions**

### **Issue 1: Regno Not Saved During Signup**
**Symptoms**: Form accepts regno but database shows NULL

**Debug Steps**:
1. Check if professional_profile table exists
2. Verify foreign key constraint is working
3. Check if insert operations are successful

**Solution**: The debug version creates professional_profile first, then doctor record

### **Issue 2: Onboarding Data Not Saved**
**Symptoms**: Success message shows but data isn't in database

**Debug Steps**:
1. Check if update operations are successful
2. Verify user authentication
3. Check database permissions

**Solution**: The debug version shows exactly what data is being sent and received

### **Issue 3: Redirect Issues**
**Symptoms**: Redirects back to onboarding instead of dashboard

**Debug Steps**:
1. Check user authentication state
2. Verify dashboard path exists
3. Check for JavaScript errors

**Solution**: The debug version uses `router.push()` and clears cached data

## 📋 **Testing Checklist**

### **Signup Testing:**
- [ ] Fill out signup form with valid data
- [ ] Watch debug info panel for step-by-step progress
- [ ] Check browser console for errors
- [ ] Verify data appears in database after signup
- [ ] Confirm redirect to onboarding works

### **Onboarding Testing:**
- [ ] Complete onboarding form
- [ ] Watch debug info panel for database operations
- [ ] Check if all data is saved correctly
- [ ] Verify redirect to dashboard works
- [ ] Confirm regno is properly linked

## 🚀 **Quick Fix Commands**

### **Reset to Debug Versions:**
```bash
# Signup debug
cp app/(auth)/signup/doctor/page-debug.tsx app/(auth)/signup/doctor/page.tsx

# Onboarding debug  
cp app/(main)/doctor/onboarding/page-debug.tsx app/(main)/doctor/onboarding/page.tsx
```

### **Test Database Operations:**
```sql
-- Run this in Supabase SQL Editor
-- Copy contents of scripts/debug-signup-onboarding.sql
```

## 📞 **Next Steps**

1. **Run the debug script** to test database operations
2. **Use debug versions** to see exactly what's happening
3. **Check the debug info panel** for detailed process tracking
4. **Report specific error messages** from the debug output

The debug versions will show you exactly where the process is failing and what data is being sent/received. This will help identify the root cause of the issues.

## 🎉 **Expected Debug Output**

### **Successful Signup:**
```
Starting signup process...
Supabase URL: https://your-project.supabase.co
Checking email uniqueness...
Email is unique ✓
Checking regno uniqueness...
Regno is unique ✓
Creating professional profile...
Professional profile created with ID: TEST123 ✓
Creating doctor record...
Doctor record created with ID: uuid-here ✓
Creating Supabase auth user...
Auth user created: auth-uuid-here ✓
Signup completed successfully!
```

### **Successful Onboarding:**
```
Fetching doctor data from database...
Doctor record found: uuid-here
Current regno: TEST123
Doctor data loaded successfully ✓
Starting onboarding submission...
Checking professional profile...
Updating existing professional profile...
Professional profile updated: TEST123 ✓
Updating doctor record...
Update data: {...}
Doctor record updated successfully: uuid-here ✓
Final regno: TEST123
Onboarding completed successfully!
Redirecting to dashboard...
```

Use these debug versions to identify exactly where the process is failing! 🔍
