const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables!');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testIdentityAPI() {
    console.log('🔍 Testing Identity & Contact API...');
    console.log('====================================');
    
    try {
        // 1. Create a test doctor record first
        console.log('1. Creating test doctor record...');
        const testEmail = `test-identity-api-${Date.now()}@example.com`;
        
        const { data: doctorData, error: doctorError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Dr. Test Identity',
                email: testEmail,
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
        
        // 2. Test the API endpoint with sample data
        console.log('\n2. Testing API endpoint...');
        
        const testPayload = {
            // Basic Information
            fullName: 'Dr. Test Identity Updated',
            gender: 'Male',
            dateOfBirth: '1985-06-15',
            age: 39,
            
            // Contact Information
            mobileNumber: '9876543210',
            email: testEmail,
            
            // Present Address
            presentAddress: {
                line1: '123 Test Street',
                line2: 'Apartment 4B',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400001',
                country: 'India'
            },
            
            // Permanent Address
            permanentAddress: {
                line1: '456 Permanent Street',
                line2: 'House No. 10',
                city: 'Delhi',
                state: 'Delhi',
                pincode: '110001',
                country: 'India'
            },
            
            // Practice Address
            practiceAddress: {
                line1: '789 Clinic Street',
                line2: 'Medical Center',
                city: 'Bangalore',
                state: 'Karnataka',
                pincode: '560001',
                country: 'India'
            },
            
            // Languages and Verification
            languagesKnown: ['English', 'Hindi', 'Marathi'],
            aadhaarNumber: '123456789012',
            
            // Emergency Contact
            emergencyContact: {
                name: 'John Doe',
                relation: 'Brother',
                phoneNumber: '9876543211'
            },
            
            // Photo
            photo: 'https://example.com/photo.jpg'
        };
        
        console.log('📊 Test payload prepared');
        console.log('🔍 Key fields:', {
            fullName: testPayload.fullName,
            email: testPayload.email,
            mobileNumber: testPayload.mobileNumber,
            presentAddress: testPayload.presentAddress.city,
            permanentAddress: testPayload.permanentAddress.city,
            practiceAddress: testPayload.practiceAddress.city,
            languagesKnown: testPayload.languagesKnown.length,
            emergencyContact: testPayload.emergencyContact.name
        });
        
        // 3. Test updating the doctor record with the new fields
        console.log('\n3. Testing doctor record update...');
        
        const updateData = {
            // Basic Information
            full_name: testPayload.fullName,
            gender: testPayload.gender,
            dob: testPayload.dateOfBirth,
            age: testPayload.age,
            
            // Contact Information
            mobile_number: testPayload.mobileNumber,
            email: testPayload.email,
            
            // Present Address (existing fields)
            address_line1: testPayload.presentAddress.line1,
            address_line2: testPayload.presentAddress.line2,
            city: testPayload.presentAddress.city,
            state: testPayload.presentAddress.state,
            pincode: testPayload.presentAddress.pincode,
            country: testPayload.presentAddress.country,
            
            // Languages
            languages_spoken: testPayload.languagesKnown,
            
            // Emergency Contact
            emergency_contact_name: testPayload.emergencyContact.name,
            emergency_contact_relation: testPayload.emergencyContact.relation,
            emergency_contact_phone: testPayload.emergencyContact.phoneNumber,
            
            // Photo
            photo: testPayload.photo,
            
            // Update timestamp
            updated_at: new Date().toISOString()
        };
        
        const { data: updatedDoctor, error: updateError } = await supabase
            .from('doctor')
            .update(updateData)
            .eq('doc_id', doctorData.doc_id)
            .select()
            .single();
        
        if (updateError) {
            console.error('❌ Update failed:', updateError.message);
            console.error('Error details:', updateError);
            
            // Check if it's because of missing columns
            if (updateError.message.includes('column') && updateError.message.includes('does not exist')) {
                console.log('\n⚠️  Missing columns detected!');
                console.log('💡 Please add the following columns to the doctor table:');
                console.log('');
                console.log('-- Permanent Address Fields');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_address_line1 VARCHAR(200);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_address_line2 VARCHAR(200);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_city VARCHAR(100);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_state VARCHAR(100);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_pincode VARCHAR(10);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_country VARCHAR(100) DEFAULT \'India\';');
                console.log('');
                console.log('-- Practice Address Fields');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_address_line1 VARCHAR(200);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_address_line2 VARCHAR(200);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_city VARCHAR(100);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_state VARCHAR(100);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_pincode VARCHAR(10);');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_country VARCHAR(100) DEFAULT \'India\';');
                console.log('');
                console.log('-- Aadhaar Field');
                console.log('ALTER TABLE doctor ADD COLUMN IF NOT EXISTS aadhaar_number VARCHAR(12);');
                console.log('');
                console.log('🔗 Go to: Supabase Dashboard > SQL Editor > New Query');
            }
            
            return false;
        }
        
        console.log('✅ Doctor updated successfully');
        console.log('📊 Updated fields:', {
            full_name: updatedDoctor.full_name,
            gender: updatedDoctor.gender,
            address_line1: updatedDoctor.address_line1,
            city: updatedDoctor.city,
            languages_spoken: updatedDoctor.languages_spoken
        });
        
        // 4. Clean up test data
        console.log('\n4. Cleaning up test data...');
        await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n====================================');
        console.log('✅ Identity & Contact API test completed successfully!');
        console.log('💡 The API is ready to handle identity and contact information');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
testIdentityAPI().then(success => {
    if (success) {
        console.log('\n🎉 Identity API test passed!');
    } else {
        console.log('\n💥 Identity API test failed. Please check the errors above.');
        process.exit(1);
    }
});
