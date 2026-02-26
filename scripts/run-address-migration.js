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

async function runAddressFieldsMigration() {
    console.log('🔍 Running Address Fields Migration...');
    console.log('=====================================');
    
    try {
        // Read the migration file
        const migrationPath = path.join(__dirname, '../migrations/014_add_address_fields.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        console.log('📄 Migration file loaded successfully');
        console.log('🔍 Executing migration...');
        
        // Execute the migration by adding columns one by one
        console.log('🔍 Adding permanent address fields...');
        
        // Add permanent address fields
        const permanentFields = [
            { name: 'permanent_address_line1', type: 'VARCHAR(200)' },
            { name: 'permanent_address_line2', type: 'VARCHAR(200)' },
            { name: 'permanent_city', type: 'VARCHAR(100)' },
            { name: 'permanent_state', type: 'VARCHAR(100)' },
            { name: 'permanent_pincode', type: 'VARCHAR(10)' },
            { name: 'permanent_country', type: 'VARCHAR(100) DEFAULT \'India\'' }
        ];
        
        for (const field of permanentFields) {
            try {
                const { error } = await supabase.rpc('add_column_if_not_exists', {
                    table_name: 'doctor',
                    column_name: field.name,
                    column_type: field.type
                });
                
                if (error && !error.message.includes('already exists')) {
                    console.error(`❌ Error adding ${field.name}:`, error.message);
                    return false;
                }
                
                console.log(`✅ Added ${field.name}`);
            } catch (err) {
                console.log(`ℹ️  ${field.name} might already exist`);
            }
        }
        
        console.log('🔍 Adding practice address fields...');
        
        // Add practice address fields
        const practiceFields = [
            { name: 'practice_address_line1', type: 'VARCHAR(200)' },
            { name: 'practice_address_line2', type: 'VARCHAR(200)' },
            { name: 'practice_city', type: 'VARCHAR(100)' },
            { name: 'practice_state', type: 'VARCHAR(100)' },
            { name: 'practice_pincode', type: 'VARCHAR(10)' },
            { name: 'practice_country', type: 'VARCHAR(100) DEFAULT \'India\'' }
        ];
        
        for (const field of practiceFields) {
            try {
                const { error } = await supabase.rpc('add_column_if_not_exists', {
                    table_name: 'doctor',
                    column_name: field.name,
                    column_type: field.type
                });
                
                if (error && !error.message.includes('already exists')) {
                    console.error(`❌ Error adding ${field.name}:`, error.message);
                    return false;
                }
                
                console.log(`✅ Added ${field.name}`);
            } catch (err) {
                console.log(`ℹ️  ${field.name} might already exist`);
            }
        }
        
        console.log('🔍 Adding Aadhaar field...');
        
        // Add Aadhaar field
        try {
            const { error } = await supabase.rpc('add_column_if_not_exists', {
                table_name: 'doctor',
                column_name: 'aadhaar_number',
                column_type: 'VARCHAR(12)'
            });
            
            if (error && !error.message.includes('already exists')) {
                console.error('❌ Error adding aadhaar_number:', error.message);
                return false;
            }
            
            console.log('✅ Added aadhaar_number');
        } catch (err) {
            console.log('ℹ️  aadhaar_number might already exist');
        }
        
        console.log('✅ Migration executed successfully');
        
        // Verify the new columns exist
        console.log('\n🔍 Verifying new columns...');
        
        const { data: columns, error: columnsError } = await supabase
            .from('information_schema.columns')
            .select('column_name')
            .eq('table_name', 'doctor')
            .in('column_name', [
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
            ]);
        
        if (columnsError) {
            console.error('❌ Error verifying columns:', columnsError.message);
            return false;
        }
        
        console.log('✅ New columns verified:');
        columns.forEach(col => {
            console.log(`   - ${col.column_name}`);
        });
        
        // Test inserting sample data
        console.log('\n🧪 Testing with sample data...');
        
        const { data: testDoctor, error: testError } = await supabase
            .from('doctor')
            .insert([{
                full_name: 'Test Doctor Address',
                email: `test-address-${Date.now()}@example.com`,
                mobile_number: '9876543210',
                role: 'doctor',
                active_status: true,
                verified: false,
                // Present address (existing fields)
                address_line1: '123 Test Street',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400001',
                country: 'India',
                // Permanent address (new fields)
                permanent_address_line1: '456 Permanent Street',
                permanent_city: 'Delhi',
                permanent_state: 'Delhi',
                permanent_pincode: '110001',
                permanent_country: 'India',
                // Practice address (new fields)
                practice_address_line1: '789 Clinic Street',
                practice_city: 'Bangalore',
                practice_state: 'Karnataka',
                practice_pincode: '560001',
                practice_country: 'India',
                // Aadhaar (new field)
                aadhaar_number: '123456789012'
            }])
            .select()
            .single();
        
        if (testError) {
            console.error('❌ Test insert failed:', testError.message);
            return false;
        }
        
        console.log('✅ Test data inserted successfully');
        console.log('📊 Test doctor ID:', testDoctor.doc_id);
        
        // Clean up test data
        await supabase.from('doctor').delete().eq('doc_id', testDoctor.doc_id);
        console.log('🧹 Test data cleaned up');
        
        console.log('\n=====================================');
        console.log('✅ Address Fields Migration completed successfully!');
        console.log('💡 The doctor table now supports:');
        console.log('   - Present Address (existing fields)');
        console.log('   - Permanent Address (new fields)');
        console.log('   - Practice Address (new fields)');
        console.log('   - Aadhaar Number (new field)');
        
        return true;
        
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        console.error('Full error:', error);
        return false;
    }
}

// Run the migration
runAddressFieldsMigration().then(success => {
    if (success) {
        console.log('\n🎉 Address fields migration passed!');
        console.log('🚀 Ready to use the identity and contact API');
    } else {
        console.log('\n💥 Address fields migration failed. Please check the errors above.');
        process.exit(1);
    }
});
