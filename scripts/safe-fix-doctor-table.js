const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Load environment variables
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables')
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runSafeMigration() {
  try {
    console.log('🚀 Starting safe doctor table fix...')
    
    // Read the safe migration file
    const migrationPath = path.join(__dirname, '../migrations/007_safe_doctor_table_fix.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    console.log('📄 Running safe migration SQL...')
    
    // Execute the migration using Supabase RPC
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL })
    
    if (error) {
      console.error('❌ Migration failed:', error)
      
      // Try alternative approach - execute SQL directly
      console.log('🔄 Trying alternative approach...')
      
      // Split SQL into individual statements and execute them
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.startsWith('/*'))
      
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            console.log(`Executing: ${statement.substring(0, 80)}...`)
            const { error: stmtError } = await supabase.rpc('exec_sql', { sql: statement })
            if (stmtError) {
              console.error(`Statement failed: ${stmtError.message}`)
              // Continue with other statements
            } else {
              console.log('✅ Statement executed successfully')
            }
          } catch (err) {
            console.error(`Statement error: ${err.message}`)
          }
        }
      }
    } else {
      console.log('✅ Migration completed successfully!')
    }
    
  } catch (err) {
    console.error('❌ Migration error:', err)
  }
}

async function testDoctorTable() {
  try {
    console.log('🔍 Testing doctor table structure...')
    
    // Test if we can select all required columns
    const { data, error } = await supabase
      .from('doctor')
      .select('Doc_id, full_name, regno, email, phone_number, password, created_at, gender, dob, age, photo, languages_spoken, address, verified')
      .limit(1)
    
    if (error) {
      console.error('❌ Table structure test failed:', error)
      return false
    }
    
    console.log('✅ Doctor table structure is correct!')
    console.log('📋 Available columns:', Object.keys(data[0] || {}))
    
    return true
    
  } catch (err) {
    console.error('❌ Test error:', err)
    return false
  }
}

async function testSignupFlow() {
  try {
    console.log('🧪 Testing signup flow...')
    
    // Test signup fields
    const { data: signupTest, error: signupError } = await supabase
      .from('doctor')
      .insert([{
        full_name: 'Test Doctor',
        regno: 'TEST123',
        email: 'test@example.com',
        phone_number: '1234567890',
        password: 'password123'
      }])
      .select()
      .single()
    
    if (signupError) {
      console.error('❌ Signup flow test failed:', signupError)
      return false
    }
    
    console.log('✅ Signup flow test passed')
    
    // Test onboarding update
    const { error: onboardingError } = await supabase
      .from('doctor')
      .update({
        gender: 'Male',
        dob: '1990-01-01',
        age: 34,
        photo: 'https://example.com/photo.jpg',
        languages_spoken: 'English, Spanish',
        address: '123 Test St, Test City, TC 12345',
        verified: true
      })
      .eq('email', 'test@example.com')
    
    if (onboardingError) {
      console.error('❌ Onboarding flow test failed:', onboardingError)
      // Clean up
      await supabase.from('doctor').delete().eq('email', 'test@example.com')
      return false
    }
    
    console.log('✅ Onboarding flow test passed')
    
    // Clean up test data
    await supabase.from('doctor').delete().eq('email', 'test@example.com')
    
    return true
    
  } catch (err) {
    console.error('❌ Test error:', err)
    return false
  }
}

async function main() {
  console.log('🏥 Rekuver Doctor Table Safe Fix')
  console.log('=================================')
  
  // Step 1: Run safe migration
  await runSafeMigration()
  
  // Step 2: Test table structure
  const structureOk = await testDoctorTable()
  
  if (structureOk) {
    // Step 3: Test signup and onboarding flows
    const testPassed = await testSignupFlow()
    
    console.log('')
    console.log('=================================')
    if (testPassed) {
      console.log('🎉 All tests passed! Doctor table is ready.')
      console.log('✅ Signup flow: Working')
      console.log('✅ Onboarding flow: Working')
      console.log('✅ Database structure: Correct')
    } else {
      console.log('❌ Some tests failed. Please check the errors above.')
    }
  } else {
    console.log('❌ Table structure is incorrect. Please check the migration.')
  }
  
  console.log('=================================')
}

// Check if we're running this script directly
if (require.main === module) {
  main()
}

module.exports = { runSafeMigration, testDoctorTable, testSignupFlow }
