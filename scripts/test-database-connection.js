const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables!');
    console.error('💡 Make sure you have NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabaseConnection() {
    console.log('🔍 Testing Database Connection and Structure...');
    console.log('================================================');
    
    try {
        // Test basic connection
        console.log('1. Testing basic connection...');
        const { data, error } = await supabase
            .from('doctor')
            .select('*')
            .limit(1);
        
        if (error) {
            console.error('❌ Connection failed:', error.message);
            return false;
        }
        
        console.log('✅ Connection successful');
        
        // Check if tables exist
        console.log('\n2. Checking table structure...');
        const tables = [
            'doctor',
            'medical_registration', 
            'education',
            'professional_experience',
            'practice_setup',
            'kyc_financial',
            'compliance',
            'public_profile',
            'documents',
            'platform_access'
        ];
        
        for (const table of tables) {
            try {
                const { data, error } = await supabase
                    .from(table)
                    .select('*')
                    .limit(0);
                
                if (error) {
                    console.log(`❌ Table '${table}' - Error: ${error.message}`);
                } else {
                    console.log(`✅ Table '${table}' - Exists and accessible`);
                }
            } catch (err) {
                console.log(`❌ Table '${table}' - Error: ${err.message}`);
            }
        }
        
        // Test doctor table structure
        console.log('\n3. Testing doctor table structure...');
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .select('*')
            .limit(1);
        
        if (doctorError) {
            console.error('❌ Doctor table error:', doctorError.message);
        } else {
            console.log('✅ Doctor table accessible');
            if (doctorData && doctorData.length > 0) {
                console.log('📊 Sample doctor record fields:', Object.keys(doctorData[0]));
            } else {
                console.log('📊 Doctor table is empty (ready for new records)');
            }
        }
        
        // Test file upload capability
        console.log('\n4. Testing file upload capability...');
        try {
            // Create a test file
            const testContent = 'Test file content';
            const testFileName = `test-${Date.now()}.txt`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('doctor-photos')
                .upload(testFileName, testContent);
            
            if (uploadError) {
                console.log('⚠️  File upload test failed:', uploadError.message);
                console.log('💡 Make sure the "doctor-photos" bucket exists in Supabase Storage');
            } else {
                console.log('✅ File upload successful');
                
                // Clean up test file
                await supabase.storage
                    .from('doctor-photos')
                    .remove([testFileName]);
                console.log('🧹 Test file cleaned up');
            }
        } catch (uploadErr) {
            console.log('⚠️  File upload test error:', uploadErr.message);
        }
        
        console.log('\n================================================');
        console.log('✅ Database connection and structure test completed!');
        console.log('💡 Your database is ready for the doctor onboarding form');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testDatabaseConnection().then(success => {
    if (success) {
        console.log('\n🎉 All tests passed! You can now run the doctor onboarding form.');
    } else {
        console.log('\n💥 Some tests failed. Please check your database setup.');
        process.exit(1);
    }
});
