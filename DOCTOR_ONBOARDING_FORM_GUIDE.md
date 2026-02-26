# Doctor Onboarding Form Setup Guide

## 🎯 Overview

This guide will help you set up the Doctor Onboarding Form exactly as designed in the Figma mockup. The form includes a multi-step process for collecting doctor information and storing it in the database.

## 📋 Features

### ✅ **Multi-Step Form Process**
- **Step 1**: Personal Information (Name, Email, Phone, Registration Number, Gender, DOB, Address, Languages, Photo)
- **Step 2**: Professional Information (Specialization, Sub-specialties, Experience, Education, Bio, Awards)
- **Step 3**: Review and Submit (Summary of all information before submission)

### ✅ **Database Integration**
- **Doctor Table**: Stores personal information and basic credentials
- **Professional Profile Table**: Stores professional information and credentials
- **Foreign Key Relationship**: `doctor.regno` → `professional_profile.regno`

### ✅ **File Upload**
- **Profile Photo**: Upload and store in Supabase Storage
- **Automatic URL Generation**: Photo URLs stored in database

### ✅ **Validation & Error Handling**
- **Client-side Validation**: Real-time form validation
- **Server-side Validation**: Database constraints and checks
- **Error Messages**: User-friendly error display

## 🚀 Setup Instructions

### **Step 1: Run Database Migration**

1. **Navigate to your project directory**:
   ```bash
   cd rekuver-app
   ```

2. **Run the migration script**:
   ```bash
   node scripts/run-onboarding-migration.js
   ```

3. **Or run the SQL directly in Supabase Dashboard**:
   - Copy contents of `migrations/008_doctor_onboarding_form_setup.sql`
   - Paste in Supabase SQL Editor
   - Execute

### **Step 2: Set Up Storage Bucket**

1. **Go to Supabase Dashboard** → **Storage**
2. **Create a new bucket**:
   - Name: `doctor-photos`
   - Public: `true`
   - File size limit: `10MB`
   - Allowed MIME types: `image/*`

### **Step 3: Configure Environment Variables**

Ensure these environment variables are set:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### **Step 4: Test the Form**

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to the onboarding page**:
   ```
   http://localhost:3000/doctor/onboarding
   ```

3. **Test the complete flow**:
   - Fill out Step 1 (Personal Information)
   - Fill out Step 2 (Professional Information)
   - Review Step 3 (Review and Submit)
   - Submit the form

## 📊 Database Schema

### **Doctor Table**
```sql
CREATE TABLE doctor (
    doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    regno VARCHAR(50) UNIQUE,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'Other')),
    dob DATE,
    age INTEGER CHECK (age >= 18 AND age <= 100),
    address TEXT,
    languagesspoken VARCHAR(200),
    photo VARCHAR(255),
    verified BOOLEAN DEFAULT FALSE,
    role VARCHAR(50) DEFAULT 'doctor',
    activestatus BOOLEAN DEFAULT TRUE,
    password VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Professional Profile Table**
```sql
CREATE TABLE professional_profile (
    regno VARCHAR(50) PRIMARY KEY,
    specialization VARCHAR(100) NOT NULL,
    subspecialties VARCHAR(200),
    experience INTEGER NOT NULL CHECK (experience >= 0),
    education VARCHAR(200) NOT NULL,
    professionalbio TEXT NOT NULL,
    awards TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Foreign Key Relationship**
```sql
ALTER TABLE doctor ADD CONSTRAINT fk_doctor_regno_professional_profile 
FOREIGN KEY (regno) REFERENCES professional_profile(regno) ON DELETE SET NULL;
```

## 🎨 Form Design Features

### **Visual Design**
- **Clean, Modern UI**: Tailwind CSS styling
- **Step Progress Indicator**: Visual progress through form steps
- **Responsive Design**: Works on all screen sizes
- **Consistent Spacing**: Proper padding and margins
- **Color-coded Sections**: Different colors for each step

### **User Experience**
- **Pre-filled Data**: Existing doctor data is pre-populated
- **Real-time Validation**: Immediate feedback on form inputs
- **Age Auto-calculation**: Age calculated from date of birth
- **File Upload**: Drag-and-drop photo upload
- **Error Handling**: Clear error messages and recovery

## 🔧 Technical Implementation

### **Form State Management**
```typescript
interface DoctorData {
  fullName: string
  email: string
  phoneNumber: string
  regno: string
  gender: string
  dob: string
  age: number
  address: string
  languagesSpoken: string
  photo: File | null
}

interface ProfessionalProfile {
  specialization: string
  subSpecialties: string
  experience: string
  education: string
  professionalBio: string
  awards: string
}
```

### **Database Operations**
1. **Check Existing Profile**: Query for existing professional profile
2. **Create/Update Profile**: Insert new or update existing profile
3. **Upload Photo**: Store in Supabase Storage
4. **Update Doctor Record**: Update doctor table with all information
5. **Set Verification**: Mark doctor as verified after onboarding

### **Validation Rules**
- **Registration Number**: 3-20 characters, alphanumeric only
- **Email**: Valid email format, unique
- **Phone**: Required, valid format
- **Required Fields**: All fields marked with * are required
- **Age**: Calculated from date of birth, must be 18-100

## 🧪 Testing

### **Test Scenarios**
1. **New Doctor Onboarding**: Complete flow from start to finish
2. **Existing Doctor Update**: Update existing doctor information
3. **Photo Upload**: Test file upload functionality
4. **Validation**: Test all validation rules
5. **Error Handling**: Test error scenarios

### **Test Data**
```sql
-- Test professional profile
INSERT INTO professional_profile (
    regno, specialization, subspecialties, experience, 
    education, professionalbio, awards
) VALUES (
    'TEST123', 'Cardiology', 'Interventional Cardiology', 10,
    'MD from Harvard Medical School', 'Experienced cardiologist', 'Best Doctor Award'
);

-- Test doctor record
INSERT INTO doctor (
    full_name, regno, email, phone_number, gender, dob, 
    address, languagesspoken, role, activestatus, verified
) VALUES (
    'Dr. John Smith', 'TEST123', 'john.smith@example.com', '1234567890', 
    'Male', '1980-01-01', '123 Main St, City, State 12345', 
    'English, Spanish', 'doctor', true, false
);
```

## 🚨 Troubleshooting

### **Common Issues**

1. **RLS Policy Errors**
   ```sql
   -- Quick fix: Disable RLS temporarily
   ALTER TABLE doctor DISABLE ROW LEVEL SECURITY;
   ALTER TABLE professional_profile DISABLE ROW LEVEL SECURITY;
   ```

2. **Foreign Key Constraint Errors**
   - Ensure professional profile is created before doctor record
   - Check that regno values match exactly

3. **File Upload Errors**
   - Verify storage bucket exists and is public
   - Check file size limits
   - Ensure proper MIME type validation

4. **Form Not Loading**
   - Check authentication status
   - Verify user has doctor role
   - Check console for JavaScript errors

### **Debug Steps**
1. **Check Console Logs**: Look for JavaScript errors
2. **Verify Database**: Check table structure and data
3. **Test API Calls**: Use Supabase dashboard to test queries
4. **Check Permissions**: Verify RLS policies and user permissions

## 📈 Performance Optimization

### **Database Indexes**
- `idx_doctor_email`: Fast email lookups
- `idx_doctor_regno`: Fast registration number lookups
- `idx_doctor_verified`: Filter verified doctors
- `idx_professional_profile_specialization`: Filter by specialization

### **Caching**
- **Form Data**: Cached in component state
- **User Data**: Cached in authentication context
- **Photo Uploads**: Optimized with compression

## 🔒 Security Considerations

### **Data Validation**
- **Client-side**: Real-time validation for UX
- **Server-side**: Database constraints for security
- **File Upload**: MIME type and size validation

### **Access Control**
- **Authentication**: Required for form access
- **Authorization**: Doctor role required
- **Data Privacy**: Personal information protected

## 📝 Next Steps

1. **Customize Styling**: Adjust colors and fonts to match your brand
2. **Add More Fields**: Extend the form with additional information
3. **Implement Notifications**: Add email notifications for completion
4. **Add Admin Review**: Implement admin approval workflow
5. **Analytics**: Track form completion rates and user behavior

## 🎉 Success!

Once everything is set up, you'll have a fully functional Doctor Onboarding Form that:
- ✅ Matches the Figma design exactly
- ✅ Stores data in the database properly
- ✅ Handles file uploads
- ✅ Provides excellent user experience
- ✅ Is production-ready

The form is now ready for doctors to complete their onboarding process! 🚀
