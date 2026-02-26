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
    console.log('🔍 Testing Database Connection...');
    console.log('================================');
    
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
        
        // Check table structure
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
        
        console.log('\n================================');
        console.log('✅ Database connection test completed!');
        console.log('💡 Your database is ready for the doctor onboarding form');
        
        console.log('\n📋 Next Steps:');
        console.log('1. Create storage buckets in Supabase dashboard:');
        console.log('   - Go to Storage in your Supabase dashboard');
        console.log('   - Create bucket: "doctor-photos" (public)');
        console.log('   - Create bucket: "doctor-documents" (public)');
        console.log('2. Test the onboarding form');
        console.log('3. Check browser console for detailed error messages');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testDatabaseConnection().then(success => {
    if (success) {
        console.log('\n🎉 Database test passed!');
    } else {
        console.log('\n💥 Database test failed. Please check your setup.');
        process.exit(1);
    }
});
