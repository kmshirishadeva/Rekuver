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

async function testEducationTable() {
    console.log('🔍 Testing Education Table...');
    console.log('========================');
    
    try {
        // 1. Test if education table exists and is accessible
        console.log('1. Testing education table access...');
        const { data: tableCheck, error: tableError } = await supabase
            .from('education')
            .select('*')
            .limit(1);
        
        if (tableError) {
            console.error('❌ Education table access failed:', tableError.message);
            console.error('Error details:', tableError);
            return false;
        }
        
        console.log('✅ Education table is accessible');
        
        // 2. First create a doctor record
        console.log('\n2. Creating test doctor record...');
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Test Doctor',
                email: `test-education-${Date.now()}@example.com`,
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
        
        // 3. Test creating a medical registration record
        console.log('\n3. Creating test medical registration...');
        const testRegno = `TEST${Date.now()}`;
        
        const { data: medRegData, error: medRegError } = await supabase
            .from('medical_registration')
            .insert([{
                regno: testRegno,
                doc_id: doctorData.doc_id,
                medical_council: 'Test Council',
                registration_number: testRegno,
                registration_year: '2020',
                primary_specialty: 'General Medicine',
                subspecialties: []
            }])
            .select()
            .single();
        
        if (medRegError) {
            console.error('❌ Medical registration creation failed:', medRegError.message);
            console.error('Error details:', medRegError);
            return false;
        }
        
        console.log('✅ Medical registration created:', medRegData.regno);
        
        // 3. Test creating an education record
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
        
        console.log('🔍 Education data:', {
            regno: educationData.regno,
            highest_qualification: educationData.highest_qualification,
            medical_degree: educationData.medical_degree,
            medical_college: educationData.medical_college,
            university_board: educationData.university_board,
            graduation_year: educationData.graduation_year
        });
        
        const { data: educationResult, error: educationError } = await supabase
            .from('education')
            .insert([educationData])
            .select()
            .single();
        
        if (educationError) {
            console.error('❌ Education creation failed:', educationError.message);
            console.error('Error details:', educationError);
            console.error('Education data:', educationData);
            return false;
        }
        
        console.log('✅ Education record created successfully');
        console.log('📊 Education ID:', educationResult.education_id);
        
        // 5. Clean up test data
        console.log('\n5. Cleaning up test data...');
        await supabase.from('education').delete().eq('regno', testRegno);
        await supabase.from('medical_registration').delete().eq('regno', testRegno);
        await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Education table test completed successfully!');
        console.log('💡 The education table is working correctly');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testEducationTable().then(success => {
    if (success) {
        console.log('\n🎉 Education table test passed!');
    } else {
        console.log('\n💥 Education table test failed. Please check the errors above.');
        process.exit(1);
    }
});
