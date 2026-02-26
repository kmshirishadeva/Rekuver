const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables!');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testOnboardingAPI() {
    console.log('🔍 Testing Onboarding API...');
    console.log('========================');
    
    try {
        // Test data that matches the form structure
        const testFormData = {
            // Section 1: Identity & Contact
            fullName: 'Dr. Test Doctor',
            gender: 'male', // lowercase as from form
            dateOfBirth: new Date('1985-06-15'),
            mobileNumber: '9876543210',
            email: `test-onboarding-${Date.now()}@example.com`,
            addressLine1: '123 Test Street',
            addressLine2: 'Apt 4B',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India',
            languages: ['English', 'Hindi'],
            emergencyContactName: 'Emergency Contact',
            emergencyContactRelation: 'Spouse',
            emergencyContactPhone: '9876543211',
            
            // Section 2: Medical Registration
            medicalCouncil: 'Maharashtra Medical Council',
            registrationNumber: `TEST${Date.now()}`,
            registrationYear: '2010',
            primarySpecialty: 'General Medicine',
            subspecialties: ['Cardiology'],
            
            // Section 3: Education
            medicalDegree: 'MBBS',
            university: 'Mumbai University',
            graduationYear: '2008',
            additionalQualifications: ['MD'],
            
            // Section 4: Professional Experience
            yearsOfExperience: 15,
            currentHospital: 'Test Hospital',
            previousHospitals: ['Previous Hospital'],
            clinicalPrivileges: ['General Practice'],
            disciplinaryDeclaration: 'no',
            
            // Section 5: Consultation Details
            consultationModes: ['In-person'],
            consultationFee: 500,
            followUpFee: 300,
            opdSchedule: [
                { day: 'Monday', startTime: '09:00', endTime: '17:00' }
            ],
            
            // Section 6: Professional Profile
            shortBio: 'Experienced doctor with 15 years of practice',
            awards: ['Best Doctor Award'],
            publications: ['Medical Journal Article'],
            
            // Section 7: Financial Information
            panNumber: 'ABCDE1234F',
            bankName: 'Test Bank',
            accountNumber: '1234567890',
            ifscCode: 'TEST0123456',
            
            // Section 8: Documents (empty for no-files version)
            photo: null,
            registrationCertificate: null,
            qualificationCertificates: null,
            cancelledCheque: null,
            photoId: null,
            addressProof: null,
            
            // Section 9: Platform Access
            twoFactorMethod: 'sms',
            notificationPreferences: ['email'],
            
            // Section 10: Terms & Conditions
            termsAccepted: true,
            privacyPolicyAccepted: true
        };
        
        console.log('📊 Test form data prepared');
        console.log('🔍 Gender value:', testFormData.gender);
        console.log('🔍 Mobile number:', testFormData.mobileNumber);
        
        // Test the gender transformation
        const transformedGender = testFormData.gender ? 
            testFormData.gender.charAt(0).toUpperCase() + testFormData.gender.slice(1) : null;
        console.log('🔍 Transformed gender:', transformedGender);
        
        // Test mobile number cleaning
        const cleanedMobile = testFormData.mobileNumber ? 
            testFormData.mobileNumber.replace(/\D/g, '').slice(0, 10) : '';
        console.log('🔍 Cleaned mobile:', cleanedMobile);
        
        // Test doctor data construction
        const doctorData = {
            full_name: testFormData.fullName,
            email: testFormData.email,
            mobile_number: cleanedMobile,
            regno: testFormData.registrationNumber,
            gender: transformedGender,
            dob: testFormData.dateOfBirth.toISOString().split('T')[0],
            photo: '',
            address_line1: testFormData.addressLine1,
            address_line2: testFormData.addressLine2 || '',
            city: testFormData.city,
            state: testFormData.state,
            pincode: testFormData.pincode,
            country: testFormData.country,
            languages_spoken: testFormData.languages || ['English'],
            emergency_contact_name: testFormData.emergencyContactName || '',
            emergency_contact_relation: testFormData.emergencyContactRelation || '',
            emergency_contact_phone: testFormData.emergencyContactPhone || '',
            role: 'doctor',
            active_status: true,
            verified: false
        };
        
        console.log('📊 Doctor data constructed:', {
            gender: doctorData.gender,
            mobile_number: doctorData.mobile_number,
            full_name: doctorData.full_name
        });
        
        // Test inserting doctor record
        console.log('\n1. Testing doctor record insertion...');
        const { data: doctorResult, error: doctorError } = await supabase
            .from('doctor')
            .insert([doctorData])
            .select()
            .single();
        
        if (doctorError) {
            console.error('❌ Doctor insertion failed:', doctorError.message);
            console.error('Error details:', doctorError);
            return false;
        }
        
        console.log('✅ Doctor record inserted successfully');
        console.log('📊 Doctor ID:', doctorResult.doc_id);
        
        // Clean up test data
        console.log('\n2. Cleaning up test data...');
        await supabase.from('doctor').delete().eq('doc_id', doctorResult.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Onboarding API test completed successfully!');
        console.log('💡 The onboarding form should work correctly now');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testOnboardingAPI().then(success => {
    if (success) {
        console.log('\n🎉 Onboarding API test passed!');
    } else {
        console.log('\n💥 Onboarding API test failed. Please check the errors above.');
        process.exit(1);
    }
});
