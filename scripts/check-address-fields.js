const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables!');
    console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function addAddressFields() {
    console.log('🔍 Adding Address Fields to Doctor Table...');
    console.log('==========================================');
    
    try {
        // Check current table structure
        console.log('🔍 Checking current table structure...');
        const { data: currentColumns, error: currentError } = await supabase
            .from('information_schema.columns')
            .select('column_name')
            .eq('table_name', 'doctor')
            .order('ordinal_position');
        
        if (currentError) {
            console.error('❌ Error checking table structure:', currentError.message);
            return false;
        }
        
        console.log('📊 Current columns:', currentColumns.map(c => c.column_name));
        
        // Define the new fields we want to add
        const newFields = [
            'permanent_address_line1',
            'permanent_address_line2',
            'permanent_city',
            'permanent_state',
            'permanent_pincode',
            'permanent_country',
            'practice_address_line1',
            'practice_address_line2',
            'practice_city',
            'practice_state',
            'practice_pincode',
            'practice_country',
            'aadhaar_number'
        ];
        
        // Check which fields already exist
        const existingColumns = currentColumns.map(c => c.column_name);
        const fieldsToAdd = newFields.filter(field => !existingColumns.includes(field));
        
        if (fieldsToAdd.length === 0) {
            console.log('✅ All address fields already exist!');
            return true;
        }
        
        console.log('🔍 Fields to add:', fieldsToAdd);
        
        // Since we can't execute raw SQL directly, we'll create a test record to verify the structure
        console.log('\n🧪 Testing current table structure...');
        
        const testData = {
            full_name: 'Test Address Fields',
            email: `test-address-fields-${Date.now()}@example.com`,
            mobile_number: '9876543210',
            role: 'doctor',
            active_status: true,
            verified: false,
            // Present address (existing fields)
            address_line1: '123 Test Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India'
        };
        
        // Try to insert without the new fields first
        const { data: testDoctor, error: testError } = await supabase
            .from('doctor')
            .insert([testData])
            .select()
            .single();
        
        if (testError) {
            console.error('❌ Test insert failed:', testError.message);
            return false;
        }
        
        console.log('✅ Test record created:', testDoctor.doc_id);
        
        // Clean up test data
        await supabase.from('doctor').delete().eq('doc_id', testDoctor.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n==========================================');
        console.log('⚠️  Manual Migration Required');
        console.log('💡 Please run the following SQL in your Supabase dashboard:');
        console.log('');
        
        fieldsToAdd.forEach(field => {
            let columnType = 'VARCHAR(200)';
            if (field.includes('city') || field.includes('state')) {
                columnType = 'VARCHAR(100)';
            } else if (field.includes('pincode')) {
                columnType = 'VARCHAR(10)';
            } else if (field.includes('country')) {
                columnType = 'VARCHAR(100) DEFAULT \'India\'';
            } else if (field.includes('aadhaar')) {
                columnType = 'VARCHAR(12)';
            }
            
            console.log(`ALTER TABLE doctor ADD COLUMN IF NOT EXISTS ${field} ${columnType};`);
        });
        
        console.log('');
        console.log('📋 After running the SQL, the API will work correctly.');
        console.log('🔗 Go to: Supabase Dashboard > SQL Editor > New Query');
        
        return true;
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        return false;
    }
}

// Run the check
addAddressFields().then(success => {
    if (success) {
        console.log('\n🎉 Address fields check completed!');
    } else {
        console.log('\n💥 Address fields check failed. Please check the errors above.');
        process.exit(1);
    }
});
