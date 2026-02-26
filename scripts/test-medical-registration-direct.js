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

async function testMedicalRegistrationDirectly() {
    console.log('🔍 Testing Medical Registration Directly...');
    console.log('========================');
    
    try {
        // 1. Create a doctor record first
        console.log('1. Creating test doctor record...');
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Dr. Test Doctor',
                email: `test-medical-direct-${Date.now()}@example.com`,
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
        
        // 2. Test the exact same data structure as the API
        console.log('\n2. Testing medical registration with API data structure...');
        const testRegno = `TEST${Date.now()}`;
        
        const medicalRegData = {
            regno: testRegno,
            doc_id: doctorData.doc_id,
            medical_council: 'Maharashtra Medical Council',
            registration_number: testRegno,
            registration_year: '2020',
            registration_certificate_url: null,
            primary_specialty: 'General Medicine',
            subspecialties: []
        };
        
        console.log('🔍 Medical registration data:', medicalRegData);
        
        // Test the exact same function call as the API
        const { data: medRegResult, error: medRegError } = await supabase
            .from('medical_registration')
            .insert(medicalRegData)
            .select();
        
        if (medRegError) {
            console.error('❌ Medical registration creation failed:', medRegError.message);
            console.error('Error details:', medRegError);
            console.error('Error code:', medRegError.code);
            console.error('Error hint:', medRegError.hint);
            console.error('Error details field:', medRegError.details);
            console.error('Full error object:', JSON.stringify(medRegError, null, 2));
            return false;
        }
        
        console.log('✅ Medical registration created successfully');
        console.log('📊 Result:', medRegResult);
        
        // 3. Test with different data to see if there's a pattern
        console.log('\n3. Testing with different data...');
        const testRegno2 = `TEST2${Date.now()}`;
        
        const medicalRegData2 = {
            regno: testRegno2,
            doc_id: doctorData.doc_id,
            medical_council: 'Test Council',
            registration_number: testRegno2,
            registration_year: '2015',
            registration_certificate_url: null,
            primary_specialty: 'Cardiology',
            subspecialties: ['Interventional Cardiology']
        };
        
        const { data: medRegResult2, error: medRegError2 } = await supabase
            .from('medical_registration')
            .insert(medicalRegData2)
            .select();
        
        if (medRegError2) {
            console.error('❌ Second medical registration failed:', medRegError2.message);
            console.error('Error details:', medRegError2);
            return false;
        }
        
        console.log('✅ Second medical registration created successfully');
        
        // 4. Clean up test data
        console.log('\n4. Cleaning up test data...');
        await supabase.from('medical_registration').delete().eq('regno', testRegno);
        await supabase.from('medical_registration').delete().eq('regno', testRegno2);
        await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Medical registration direct test completed successfully!');
        console.log('💡 The medical registration table is working correctly');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Full error:', error);
        return false;
    }
}

// Run the test
testMedicalRegistrationDirectly().then(success => {
    if (success) {
        console.log('\n🎉 Medical registration direct test passed!');
    } else {
        console.log('\n💥 Medical registration direct test failed. Please check the errors above.');
        process.exit(1);
    }
});
