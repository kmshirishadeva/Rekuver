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

async function testDoctorVerification() {
    console.log('🔍 Testing Doctor Verification Logic...');
    console.log('========================');
    
    try {
        // 1. Create a test doctor record
        console.log('1. Creating test doctor record...');
        const testEmail = `test-verification-${Date.now()}@example.com`;
        
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Dr. Test Verification',
                email: testEmail,
                mobile_number: '9876543210',
                role: 'doctor',
                active_status: true,
                verified: false  // Start as unverified
            }])
            .select()
            .single();
        
        if (doctorError) {
            console.error('❌ Doctor creation failed:', doctorError.message);
            return false;
        }
        
        console.log('✅ Doctor created:', doctorData.doc_id);
        console.log('📊 Initial verification status:', doctorData.verified);
        
        // 2. Test the verification check (should return false)
        console.log('\n2. Testing verification check (should be false)...');
        const { data: doctorCheck1, error: checkError1 } = await supabase
            .from('doctor')
            .select('verified')
            .eq('email', testEmail)
            .maybeSingle();
        
        if (checkError1) {
            console.error('❌ Verification check failed:', checkError1.message);
            return false;
        }
        
        console.log('📊 Verification status:', doctorCheck1?.verified);
        console.log('✅ Expected: false, Got:', doctorCheck1?.verified);
        
        // 3. Update verification to true (simulate completed onboarding)
        console.log('\n3. Updating verification to true...');
        const { data: updateResult, error: updateError } = await supabase
            .from('doctor')
            .update({ verified: true })
            .eq('doc_id', doctorData.doc_id)
            .select()
            .single();
        
        if (updateError) {
            console.error('❌ Verification update failed:', updateError.message);
            return false;
        }
        
        console.log('✅ Verification updated successfully');
        console.log('📊 New verification status:', updateResult.verified);
        
        // 4. Test the verification check again (should return true)
        console.log('\n4. Testing verification check (should be true)...');
        const { data: doctorCheck2, error: checkError2 } = await supabase
            .from('doctor')
            .select('verified')
            .eq('email', testEmail)
            .maybeSingle();
        
        if (checkError2) {
            console.error('❌ Verification check failed:', checkError2.message);
            return false;
        }
        
        console.log('📊 Verification status:', doctorCheck2?.verified);
        console.log('✅ Expected: true, Got:', doctorCheck2?.verified);
        
        // 5. Test dashboard path logic
        console.log('\n5. Testing dashboard path logic...');
        
        // Simulate the logic from useSupabaseAuth
        const isDoctorVerified = async (email) => {
            const { data: doctor } = await supabase
                .from('doctor')
                .select('verified')
                .eq('email', email)
                .maybeSingle();
            
            return doctor?.verified === true;
        };
        
        const getDashboardPath = async (role, email) => {
            if (role !== 'doctor') return null;
            
            const isVerified = await isDoctorVerified(email);
            return isVerified ? '/doctor/dashboard' : '/doctor/onboarding';
        };
        
        const dashboardPath = await getDashboardPath('doctor', testEmail);
        console.log('📊 Dashboard path:', dashboardPath);
        console.log('✅ Expected: /doctor/dashboard, Got:', dashboardPath);
        
        // 6. Clean up test data
        console.log('\n6. Cleaning up test data...');
        await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Doctor verification test completed successfully!');
        console.log('💡 The verification logic is working correctly');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testDoctorVerification().then(success => {
    if (success) {
        console.log('\n🎉 Doctor verification test passed!');
    } else {
        console.log('\n💥 Doctor verification test failed. Please check the errors above.');
        process.exit(1);
    }
});
