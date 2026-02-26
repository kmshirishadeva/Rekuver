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

async function testOnboardingUpdateFlow() {
    console.log('🔍 Testing Onboarding Update Flow...');
    console.log('========================');
    
    try {
        const testEmail = `test-onboarding-update-${Date.now()}@example.com`;
        
        // 1. First create a doctor record (simulating signup)
        console.log('1. Creating doctor record (simulating signup)...');
        const signupData = {
            full_name: 'Dr. Test Doctor',
            email: testEmail,
            mobile_number: '9876543210',
            password: 'testpassword123',
            role: 'doctor',
            active_status: true,
            verified: false
        };
        
        const { data: signupResult, error: signupError } = await supabase
            .from('doctor')
            .insert([signupData])
            .select()
            .single();
        
        if (signupError) {
            console.error('❌ Signup failed:', signupError.message);
            return false;
        }
        
        console.log('✅ Doctor record created:', signupResult.doc_id);
        
        // 2. Now test the onboarding update flow
        console.log('\n2. Testing onboarding update flow...');
        const onboardingData = {
            fullName: 'Dr. Test Doctor Updated',
            email: testEmail, // Same email as signup
            mobileNumber: '9876543210',
            gender: 'male',
            dateOfBirth: new Date('1985-06-15'),
            addressLine1: '123 Test Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India',
            languages: ['English', 'Hindi'],
            medicalCouncil: 'Maharashtra Medical Council',
            registrationNumber: `TEST${Date.now()}`,
            registrationYear: '2010',
            primarySpecialty: 'General Medicine',
            subspecialties: ['Cardiology'],
            medicalDegree: 'MBBS',
            university: 'Mumbai University',
            graduationYear: '2008',
            yearsOfExperience: 15,
            currentHospital: 'Test Hospital',
            clinicalPrivileges: ['General Practice'],
            disciplinaryDeclaration: 'no',
            consultationModes: ['In-person'],
            consultationFee: 500,
            followUpFee: 300,
            opdSchedule: [{ day: 'Monday', startTime: '09:00', endTime: '17:00' }],
            shortBio: 'Experienced doctor with 15 years of practice',
            awards: ['Best Doctor Award'],
            pan: 'ABCDE1234F',
            nameOnPan: 'Dr. Test Doctor',
            bankName: 'Test Bank',
            accountNumber: '1234567890',
            ifscCode: 'TEST0123456',
            termsConsent: true,
            telemedicineConsent: true,
            phiConsent: true,
            preferredDisplayName: 'Dr. Test',
            username: `testdoc${Date.now()}`,
            twoFactorMethod: 'sms',
            notificationPreferences: ['email']
        };
        
        // Test finding existing doctor
        console.log('🔍 Looking for existing doctor record...');
        const { data: existingDoctor, error: findError } = await supabase
            .from('doctor')
            .select('doc_id, email')
            .eq('email', onboardingData.email)
            .single();
        
        if (findError) {
            console.error('❌ Could not find existing doctor record:', findError.message);
            return false;
        }
        
        console.log('✅ Found existing doctor record:', existingDoctor.doc_id);
        
        // Test updating doctor record
        console.log('🔍 Testing doctor update...');
        const doctorUpdateData = {
            full_name: onboardingData.fullName,
            mobile_number: onboardingData.mobileNumber.replace(/\D/g, '').slice(0, 10),
            regno: onboardingData.registrationNumber,
            gender: onboardingData.gender.charAt(0).toUpperCase() + onboardingData.gender.slice(1),
            dob: onboardingData.dateOfBirth.toISOString().split('T')[0],
            photo: '',
            address_line1: onboardingData.addressLine1,
            city: onboardingData.city,
            state: onboardingData.state,
            pincode: onboardingData.pincode,
            country: onboardingData.country,
            languages_spoken: onboardingData.languages,
            role: 'doctor',
            active_status: true,
            verified: false
        };
        
        const { data: updateResult, error: updateError } = await supabase
            .from('doctor')
            .update(doctorUpdateData)
            .eq('doc_id', existingDoctor.doc_id)
            .select()
            .single();
        
        if (updateError) {
            console.error('❌ Doctor update failed:', updateError.message);
            return false;
        }
        
        console.log('✅ Doctor record updated successfully');
        console.log('📊 Updated gender:', updateResult.gender);
        console.log('📊 Updated mobile:', updateResult.mobile_number);
        
        // Clean up test data
        console.log('\n3. Cleaning up test data...');
        await supabase.from('doctor').delete().eq('doc_id', signupResult.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Onboarding update flow test completed successfully!');
        console.log('💡 The onboarding form should now work correctly');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testOnboardingUpdateFlow().then(success => {
    if (success) {
        console.log('\n🎉 Onboarding update flow test passed!');
    } else {
        console.log('\n💥 Onboarding update flow test failed. Please check the errors above.');
        process.exit(1);
    }
});
