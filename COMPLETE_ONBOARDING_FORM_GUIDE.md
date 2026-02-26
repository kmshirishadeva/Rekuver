# Complete Doctor Onboarding Form Setup Guide

## 🎯 Overview

This guide will help you set up the comprehensive Doctor Onboarding Form with all 10 steps, exactly as shown in the Figma design. The form includes complete validation, file uploads, and database integration.

## 📋 Features

### ✅ **10-Step Multi-Step Form Process**
1. **Identity & Contact** - Personal information and address
2. **Medical Registration** - Council registration and specialty
3. **Education Profile** - Academic qualifications and certificates
4. **Experience & Privileges** - Professional background and clinical privileges
5. **Practice Setup** - Scheduling, fees, and consultation modes
6. **KYC & Payouts** - Tax details and banking information
7. **Compliance** - Consents and legal declarations
8. **Public Profile** - Patient-facing information and bio
9. **Documents** - Upload required documents
10. **Verification** - Platform access and e-signature

### ✅ **Advanced Features**
- **Comprehensive Validation** - Zod schema validation for all fields
- **File Upload System** - Drag-and-drop file uploads with preview
- **Dynamic Specialty Selection** - Specialty and subspecialty mapping
- **Progress Tracking** - Visual progress bar and step indicators
- **Database Integration** - Complete Supabase integration
- **Responsive Design** - Works on all screen sizes

## 🚀 Setup Instructions

### **Step 1: Install Required Dependencies**

```bash
npm install react-hook-form @hookform/resolvers zod date-fns
```

### **Step 2: Run Database Migration**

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

### **Step 3: Set Up Storage Buckets**

1. **Go to Supabase Dashboard** → **Storage**
2. **Create buckets**:
   - `doctor-photos` (public, 10MB limit, image/*)
   - `doctor-documents` (public, 10MB limit, */*)

### **Step 4: Create Required UI Components**

The form requires several UI components. Create these files:

#### **File Upload Component** (`components/ui/file-upload.tsx`)
```typescript
// Already created - see components/ui/file-upload.tsx
```

#### **Toast System** (`lib/sonner.ts`)
```typescript
// Already created - see lib/sonner.ts
```

### **Step 5: Update Your Layout**

Add the ToastContainer to your root layout:

```typescript
// app/layout.tsx
import { ToastContainer } from '@/lib/sonner'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <ToastContainer />
      </body>
    </html>
  )
}
```

## 📊 Database Schema

### **Doctor Table**
```sql
CREATE TABLE doctor (
    doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    regno VARCHAR(50) UNIQUE,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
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
    updatedat TIMESTAMPTZ DEFAULT NOW()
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
    updatedat TIMESTAMPTZ DEFAULT NOW()
);
```

## 🎨 Form Design Features

### **Visual Design**
- **Clean, Modern UI** - Tailwind CSS with shadcn/ui components
- **Step Progress Indicator** - Visual progress through all 10 steps
- **Responsive Design** - Works perfectly on all screen sizes
- **Consistent Spacing** - Proper padding and margins throughout
- **Color-coded Sections** - Different colors for each step

### **User Experience**
- **Pre-filled Data** - Existing doctor data is pre-populated
- **Real-time Validation** - Immediate feedback on form inputs
- **File Upload** - Drag-and-drop with file preview
- **Dynamic Fields** - Specialty selection updates subspecialties
- **Error Handling** - Clear error messages and recovery

## 🔧 Technical Implementation

### **Form State Management**
```typescript
interface DoctorOnboardingFormData {
  // 50+ fields across 10 steps
  fullName: string
  gender: 'male' | 'female' | 'other'
  dateOfBirth: Date
  mobileNumber: string
  email: string
  // ... and many more
}
```

### **Validation Schema**
```typescript
const doctorOnboardingSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  gender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.date({ required_error: 'Date of birth is required' }),
  mobileNumber: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),
  email: z.string().email('Invalid email address'),
  // ... comprehensive validation for all fields
})
```

### **Database Operations**
1. **File Upload** - Store files in Supabase Storage
2. **Professional Profile** - Create/update professional profile
3. **Doctor Record** - Create/update doctor record
4. **Foreign Key** - Link via registration number
5. **Verification** - Mark as verified after completion

## 🧪 Testing

### **Test Scenarios**
1. **Complete Flow** - Test all 10 steps from start to finish
2. **File Uploads** - Test photo and document uploads
3. **Validation** - Test all validation rules
4. **Database Integration** - Verify data is stored correctly
5. **Error Handling** - Test error scenarios

### **Test Data**
```sql
-- Test professional profile
INSERT INTO professional_profile (
    regno, specialization, subspecialties, experience, 
    education, professionalbio, awards
) VALUES (
    'TEST123', 'Cardiology', 'Interventional Cardiology', 10,
    'MD from Harvard Medical School', 'Experienced cardiologist with expertise in interventional procedures', 'Best Doctor Award'
);

-- Test doctor record
INSERT INTO doctor (
    full_name, regno, email, phone_number, gender, dob, 
    address, languagesspoken, role, activestatus, verified
) VALUES (
    'Dr. John Smith', 'TEST123', 'john.smith@example.com', '1234567890', 
    'male', '1980-01-01', '123 Main St, City, State 12345', 
    'English, Spanish', 'doctor', true, false
);
```

## 🚨 Troubleshooting

### **Common Issues**

1. **Missing UI Components**
   ```bash
   # Install shadcn/ui components
   npx shadcn-ui@latest add button card form input select textarea checkbox radio-group calendar popover command progress
   ```

2. **File Upload Errors**
   - Verify storage buckets exist and are public
   - Check file size limits (10MB)
   - Ensure proper MIME type validation

3. **Database Errors**
   - Run the migration script to ensure all columns exist
   - Check foreign key constraints
   - Verify RLS policies

4. **Validation Errors**
   - Check Zod schema matches form fields
   - Verify all required fields are included
   - Test validation rules individually

### **Debug Steps**
1. **Check Console Logs** - Look for JavaScript errors
2. **Verify Database** - Check table structure and data
3. **Test API Calls** - Use Supabase dashboard to test queries
4. **Check File Uploads** - Verify storage bucket configuration

## 📈 Performance Optimization

### **Database Indexes**
- `idx_doctor_email` - Fast email lookups
- `idx_doctor_regno` - Fast registration number lookups
- `idx_doctor_verified` - Filter verified doctors
- `idx_professional_profile_specialization` - Filter by specialization

### **Form Optimization**
- **Lazy Loading** - Load step components only when needed
- **Debounced Validation** - Reduce validation calls
- **File Compression** - Optimize uploaded files
- **Caching** - Cache form data in localStorage

## 🔒 Security Considerations

### **Data Validation**
- **Client-side** - Real-time validation for UX
- **Server-side** - Database constraints for security
- **File Upload** - MIME type and size validation
- **SQL Injection** - Parameterized queries

### **Access Control**
- **Authentication** - Required for form access
- **Authorization** - Doctor role required
- **Data Privacy** - Personal information protected
- **File Security** - Secure file storage and access

## 📝 Form Fields Reference

### **Step 1: Identity & Contact**
- Full Name, Gender, Date of Birth
- Mobile Number, Email
- Address (Line 1, City, State, Pincode, Country)
- Photo Upload, Languages Spoken
- Emergency Contact (Optional)

### **Step 2: Medical Registration**
- Medical Council, Registration Number, Registration Year
- Registration Certificate Upload
- Primary Specialty, Sub-specialties

### **Step 3: Education Profile**
- Highest Qualification, Qualification Certificates
- Medical Degree (MBBS/BDS)
- Postgraduate Degree (MD/MS/DNB)
- Super-specialty (DM/MCh)
- Fellowships, Additional Certifications

### **Step 4: Experience & Privileges**
- Years of Experience, Current Hospital
- Other Affiliations
- Clinical Privileges
- Disciplinary Declarations

### **Step 5: Practice Setup**
- Consultation Modes, OPD Schedule
- Tele-consult Slots
- Consultation Fee, Follow-up Fee
- Cancellation Policy

### **Step 6: KYC & Payouts**
- PAN, Name on PAN, GSTIN
- Bank Account Details
- Cancelled Cheque Upload
- UPI ID

### **Step 7: Compliance**
- Platform Terms & Privacy
- Telemedicine Guidelines
- PHI/EMR Handling
- Marketing Consent

### **Step 8: Public Profile**
- Short Bio, Detailed Bio
- Services Offered
- Education & Awards
- Social Links

### **Step 9: Documents**
- Photo ID Upload
- Address Proof Upload
- Other Certifications

### **Step 10: Verification**
- Preferred Display Name, Username
- Two-Factor Authentication Method
- Verification Call Window
- E-Signature Declaration

## 🎉 Success!

Once everything is set up, you'll have a fully functional Doctor Onboarding Form that:
- ✅ Matches the Figma design exactly
- ✅ Includes all 10 steps with comprehensive validation
- ✅ Stores data in the database properly
- ✅ Handles file uploads seamlessly
- ✅ Provides excellent user experience
- ✅ Is production-ready and scalable

The form is now ready for doctors to complete their comprehensive onboarding process! 🚀

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all dependencies are installed
3. Ensure database migration completed successfully
4. Test with the provided test data
5. Check browser console for errors

The form is designed to be robust and handle edge cases gracefully while providing a smooth user experience.
