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

async function testMedicalRegistrationFlow() {
    console.log('🔍 Testing Medical Registration Flow...');
    console.log('========================');
    
    try {
        // 1. Create a doctor record first
        console.log('1. Creating test doctor record...');
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Dr. Test Doctor',
                email: `test-medical-reg-${Date.now()}@example.com`,
                mobile_number: '9876543210',
                role: 'doctor',
                active_status: true,
                verified: false
            }])
            .select()
            .single();
        
        if (doctorError) {
            console.error('❌ Doctor creation failed:', doctorError.message);
            return false;
        }
        
        console.log('✅ Doctor created:', doctorData.doc_id);
        
        // 2. Test creating medical registration record
        console.log('\n2. Testing medical registration creation...');
        const testRegno = `TEST${Date.now()}`;
        
        const medicalRegData = {
            regno: testRegno,
            doc_id: doctorData.doc_id,
            medical_council: 'Maharashtra Medical Council',
            registration_number: testRegno,
            registration_year: '2020',
            registration_certificate_url: null, // Using null instead of empty string
            primary_specialty: 'General Medicine',
            subspecialties: ['Cardiology']
        };
        
        console.log('🔍 Medical registration data:', {
            regno: medicalRegData.regno,
            doc_id: medicalRegData.doc_id,
            medical_council: medicalRegData.medical_council,
            registration_number: medicalRegData.registration_number,
            primary_specialty: medicalRegData.primary_specialty,
            registration_certificate_url: medicalRegData.registration_certificate_url
        });
        
        const { data: medRegResult, error: medRegError } = await supabase
            .from('medical_registration')
            .insert([medicalRegData])
            .select()
            .single();
        
        if (medRegError) {
            console.error('❌ Medical registration creation failed:', medRegError.message);
            console.error('Error details:', medRegError);
            console.error('Medical registration data:', medicalRegData);
            return false;
        }
        
        console.log('✅ Medical registration created successfully');
        console.log('📊 Registration number:', medRegResult.regno);
        
        // 3. Test creating education record (depends on medical registration)
        console.log('\n3. Testing education record creation...');
        const educationData = {
            regno: testRegno,
            highest_qualification: 'MBBS',
            qualification_certificates_url: [],
            medical_degree: 'MBBS',
            medical_college: 'Test Medical College',
            university_board: 'Test University',
            graduation_year: '2015',
            postgraduate_degree: null,
            pg_college: null,
            pg_university: null,
            pg_year: null,
            superspecialty_degree: null,
            superspecialty_college: null,
            superspecialty_university: null,
            superspecialty_year: null,
            fellowships_url: [],
            additional_certifications: null
        };
        
        const { data: educationResult, error: educationError } = await supabase
            .from('education')
            .insert([educationData])
            .select()
            .single();
        
        if (educationError) {
            console.error('❌ Education creation failed:', educationError.message);
            console.error('Error details:', educationError);
            return false;
        }
        
        console.log('✅ Education record created successfully');
        console.log('📊 Education ID:', educationResult.education_id);
        
        // 4. Clean up test data
        console.log('\n4. Cleaning up test data...');
        await supabase.from('education').delete().eq('regno', testRegno);
        await supabase.from('medical_registration').delete().eq('regno', testRegno);
        await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Medical registration flow test completed successfully!');
        console.log('💡 The medical registration should work correctly now');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testMedicalRegistrationFlow().then(success => {
    if (success) {
        console.log('\n🎉 Medical registration flow test passed!');
    } else {
        console.log('\n💥 Medical registration flow test failed. Please check the errors above.');
        process.exit(1);
    }
});
