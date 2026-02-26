const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
  console.log('🔍 Checking database schema...')
  
  try {
    // Test patient table structure
    console.log('\n📋 Testing patient table...')
    const { data: patientTest, error: patientError } = await supabase
      .from('patient')
      .select('*')
      .limit(1)
    
    if (patientError) {
      console.log('❌ Patient table error:', patientError.message)
    } else {
      console.log('✅ Patient table accessible')
      if (patientTest && patientTest.length > 0) {
        console.log('📊 Sample patient record fields:', Object.keys(patientTest[0]))
      }
    }
    
    // Test doctor table structure
    console.log('\n📋 Testing doctor table...')
    const { data: doctorTest, error: doctorError } = await supabase
      .from('doctor')
      .select('*')
      .limit(1)
    
    if (doctorError) {
      console.log('❌ Doctor table error:', doctorError.message)
    } else {
      console.log('✅ Doctor table accessible')
      if (doctorTest && doctorTest.length > 0) {
        console.log('📊 Sample doctor record fields:', Object.keys(doctorTest[0]))
      }
    }
    
    // Test hospital table structure
    console.log('\n📋 Testing hospital table...')
    const { data: hospitalTest, error: hospitalError } = await supabase
      .from('hospital')
      .select('*')
      .limit(1)
    
    if (hospitalError) {
      console.log('❌ Hospital table error:', hospitalError.message)
    } else {
      console.log('✅ Hospital table accessible')
      if (hospitalTest && hospitalTest.length > 0) {
        console.log('📊 Sample hospital record fields:', Object.keys(hospitalTest[0]))
      }
    }
    
    console.log('\n🎯 Recommendations:')
    console.log('1. If you see errors about missing columns, run the database migration')
    console.log('2. Go to Supabase SQL Editor and run the migration from supabase/migrations/002_role_based_auth.sql')
    console.log('3. After migration, test the signup flow again')
    
  } catch (error) {
    console.error('❌ Schema check failed:', error)
  }
}

checkSchema()
