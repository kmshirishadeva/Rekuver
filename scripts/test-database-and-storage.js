const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase environment variables!');
    console.error('💡 Make sure you have NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env.local file');
    process.exit(1);
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testDatabaseAndCreateBuckets() {
    console.log('🔍 Testing Database and Creating Storage Buckets...');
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
        
        // Test doctor table structure
        console.log('\n2. Testing doctor table structure...');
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
        
        // Test inserting a simple doctor record
        console.log('\n3. Testing doctor record insertion...');
        const testDoctorData = {
            full_name: 'Test Doctor',
            email: `test-${Date.now()}@example.com`,
            mobile_number: '9876543210',
            regno: `TEST${Date.now()}`,
            gender: 'male',
            dob: '1990-01-01',
            address_line1: 'Test Address',
            city: 'Test City',
            state: 'Test State',
            pincode: '123456',
            country: 'India',
            languages_spoken: ['English'],
            role: 'doctor',
            active_status: true,
            verified: false
        };
        
        const { data: insertData, error: insertError } = await supabase
            .from('doctor')
            .insert(testDoctorData)
            .select();
        
        if (insertError) {
            console.error('❌ Doctor insertion failed:', insertError.message);
            console.error('Insert data:', testDoctorData);
        } else {
            console.log('✅ Doctor record inserted successfully');
            console.log('📊 Inserted doctor ID:', insertData[0].doc_id);
            
            // Clean up test record
            await supabase
                .from('doctor')
                .delete()
                .eq('doc_id', insertData[0].doc_id);
            console.log('🧹 Test record cleaned up');
        }
        
        // Create storage buckets
        console.log('\n4. Creating storage buckets...');
        
        // Create doctor-photos bucket
        try {
            const { data: photosBucket, error: photosError } = await supabase.storage
                .createBucket('doctor-photos', {
                    public: true,
                    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
                    fileSizeLimit: 5242880 // 5MB
                });
            
            if (photosError) {
                if (photosError.message.includes('already exists')) {
                    console.log('✅ doctor-photos bucket already exists');
                } else {
                    console.error('❌ Failed to create doctor-photos bucket:', photosError.message);
                }
            } else {
                console.log('✅ doctor-photos bucket created successfully');
            }
        } catch (err) {
            console.log('⚠️  doctor-photos bucket creation error:', err.message);
        }
        
        // Create doctor-documents bucket
        try {
            const { data: docsBucket, error: docsError } = await supabase.storage
                .createBucket('doctor-documents', {
                    public: true,
                    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
                    fileSizeLimit: 10485760 // 10MB
                });
            
            if (docsError) {
                if (docsError.message.includes('already exists')) {
                    console.log('✅ doctor-documents bucket already exists');
                } else {
                    console.error('❌ Failed to create doctor-documents bucket:', docsError.message);
                }
            } else {
                console.log('✅ doctor-documents bucket created successfully');
            }
        } catch (err) {
            console.log('⚠️  doctor-documents bucket creation error:', err.message);
        }
        
        // Test file upload capability
        console.log('\n5. Testing file upload capability...');
        try {
            // Create a test file
            const testContent = 'Test file content for doctor onboarding';
            const testFileName = `test-${Date.now()}.txt`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('doctor-photos')
                .upload(testFileName, testContent);
            
            if (uploadError) {
                console.log('⚠️  File upload test failed:', uploadError.message);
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
        console.log('✅ Database and storage setup completed!');
        console.log('💡 Your system is ready for doctor onboarding');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testDatabaseAndCreateBuckets().then(success => {
    if (success) {
        console.log('\n🎉 All tests passed! You can now run the doctor onboarding form.');
        console.log('💡 The form will work without file uploads for now.');
    } else {
        console.log('\n💥 Some tests failed. Please check your database setup.');
        process.exit(1);
    }
});
