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

async function testSignupFlow() {
    console.log('🔍 Testing Signup Flow...');
    console.log('========================');
    
    try {
        // Test the exact query from signup page
        console.log('1. Testing signup page table check...');
        const { data: tableCheck, error: tableError } = await supabase
            .from('doctor')
            .select('doc_id, full_name, regno, email, mobile_number, password, created_at, gender, dob, age, photo, languages_spoken, address_line1, city, state, pincode, country, verified')
            .limit(1);
        
        if (tableError) {
            console.error('❌ Table check failed:', tableError.message);
            console.error('Error details:', tableError);
            return false;
        }
        
        console.log('✅ Table check successful');
        
        // Test inserting a doctor record (like signup does)
        console.log('\n2. Testing doctor record insertion...');
        const testData = {
            full_name: 'Test Doctor Signup',
            email: `test-signup-${Date.now()}@example.com`,
            mobile_number: '9876543210',
            password: 'testpassword123',
            role: 'doctor',
            active_status: true,
            verified: false
        };
        
        const { data: insertData, error: insertError } = await supabase
            .from('doctor')
            .insert([testData])
            .select()
            .single();
        
        if (insertError) {
            console.error('❌ Doctor insertion failed:', insertError.message);
            console.error('Insert data:', testData);
            return false;
        }
        
        console.log('✅ Doctor record inserted successfully');
        console.log('📊 Inserted doctor ID:', insertData.doc_id);
        
        // Test creating professional profile (like signup does)
        console.log('\n3. Testing professional profile creation...');
        const profileData = {
            regno: `TEST${Date.now()}`,
            doc_id: insertData.doc_id,
            medical_council: 'Test Council',
            registration_number: `TEST${Date.now()}`,
            registration_year: '2020',
            primary_specialty: 'General Medicine',
            subspecialties: []
        };
        
        const { data: profileInsertData, error: profileInsertError } = await supabase
            .from('medical_registration')
            .insert([profileData])
            .select()
            .single();
        
        if (profileInsertError) {
            console.error('❌ Professional profile creation failed:', profileInsertError.message);
            console.error('Profile data:', profileData);
        } else {
            console.log('✅ Professional profile created successfully');
        }
        
        // Test updating doctor with regno
        console.log('\n4. Testing doctor regno update...');
        const { error: updateError } = await supabase
            .from('doctor')
            .update({ regno: profileData.regno })
            .eq('doc_id', insertData.doc_id);
        
        if (updateError) {
            console.error('❌ Doctor regno update failed:', updateError.message);
        } else {
            console.log('✅ Doctor regno updated successfully');
        }
        
        // Clean up test data
        console.log('\n5. Cleaning up test data...');
        await supabase.from('medical_registration').delete().eq('regno', profileData.regno);
        await supabase.from('doctor').delete().eq('doc_id', insertData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n========================');
        console.log('✅ Signup flow test completed successfully!');
        console.log('💡 The signup page should work correctly now');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testSignupFlow().then(success => {
    if (success) {
        console.log('\n🎉 Signup flow test passed!');
    } else {
        console.log('\n💥 Signup flow test failed. Please check the errors above.');
        process.exit(1);
    }
});
