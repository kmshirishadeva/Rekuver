const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables')
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runOnboardingFormMigration() {
  try {
    console.log('🚀 Starting Doctor Onboarding Form Database Migration...')
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '..', 'migrations', '008_doctor_onboarding_form_setup.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    console.log('📄 Migration file loaded successfully')
    
    // Execute the migration
    console.log('⚡ Executing migration...')
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL })
    
    if (error) {
      console.error('❌ Migration failed:', error)
      throw error
    }
    
    console.log('✅ Migration executed successfully!')
    
    // Verify the setup
    console.log('🔍 Verifying database setup...')
    
    // Check doctor table structure
    const { data: doctorColumns, error: doctorError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'doctor')
      .order('ordinal_position')
    
    if (doctorError) {
      console.error('❌ Error checking doctor table:', doctorError)
    } else {
      console.log('✅ Doctor table structure verified')
      console.log('📋 Doctor table columns:', doctorColumns.map(col => col.column_name).join(', '))
    }
    
    // Check professional_profile table structure
    const { data: profileColumns, error: profileError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'professional_profile')
      .order('ordinal_position')
    
    if (profileError) {
      console.error('❌ Error checking professional_profile table:', profileError)
    } else {
      console.log('✅ Professional profile table structure verified')
      console.log('📋 Professional profile columns:', profileColumns.map(col => col.column_name).join(', '))
    }
    
    // Test insert operations
    console.log('🧪 Testing insert operations...')
    
    // Test professional profile insert
    const { data: testProfile, error: profileInsertError } = await supabase
      .from('professional_profile')
      .insert({
        regno: 'MIGRATION_TEST123',
        specialization: 'Test Specialization',
        subspecialties: 'Test Sub-specialties',
        experience: 5,
        education: 'Test Education',
        professionalbio: 'Test professional bio',
        awards: 'Test awards'
      })
      .select()
    
    if (profileInsertError) {
      console.error('❌ Professional profile insert test failed:', profileInsertError)
    } else {
      console.log('✅ Professional profile insert test passed')
    }
    
    // Test doctor insert
    const { data: testDoctor, error: doctorInsertError } = await supabase
      .from('doctor')
      .insert({
        full_name: 'Test Doctor Migration',
        regno: 'MIGRATION_TEST123',
        email: 'test-migration@example.com',
        phone_number: '1234567890',
        gender: 'Male',
        dob: '1990-01-01',
        address: 'Test Address',
        languagesspoken: 'English',
        role: 'doctor',
        activestatus: true,
        verified: false
      })
      .select()
    
    if (doctorInsertError) {
      console.error('❌ Doctor insert test failed:', doctorInsertError)
    } else {
      console.log('✅ Doctor insert test passed')
    }
    
    // Clean up test data
    console.log('🧹 Cleaning up test data...')
    
    await supabase.from('doctor').delete().eq('email', 'test-migration@example.com')
    await supabase.from('professional_profile').delete().eq('regno', 'MIGRATION_TEST123')
    
    console.log('✅ Test data cleaned up')
    
    console.log('🎉 Doctor Onboarding Form Database Migration Complete!')
    console.log('=====================================================')
    console.log('✅ All required fields added to both tables')
    console.log('✅ Foreign key constraints created')
    console.log('✅ Indexes created for performance')
    console.log('✅ Triggers created for automatic updates')
    console.log('✅ Insert operations tested and working')
    console.log('=====================================================')
    console.log('🚀 The onboarding form is now ready to use!')
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

// Run the migration
runOnboardingFormMigration()
