const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkColumns() {
  console.log('🔍 Checking for new columns in database...')
  
  const newColumns = {
    patient: ['email', 'phone_number', 'address', 'age', 'gender'],
    doctor: ['email', 'phone_number', 'experience_years', 'hospital_affiliation'],
    hospital: ['email', 'phone_number', 'registration_number']
  }
  
  for (const [table, columns] of Object.entries(newColumns)) {
    console.log(`\n📋 Checking ${table} table for new columns...`)
    
    for (const column of columns) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select(column)
          .limit(1)
        
        if (error) {
          if (error.message.includes('does not exist')) {
            console.log(`❌ Column ${column} does not exist in ${table} table`)
          } else {
            console.log(`⚠️  Error checking ${column}: ${error.message}`)
          }
        } else {
          console.log(`✅ Column ${column} exists in ${table} table`)
        }
      } catch (err) {
        console.log(`❌ Error checking ${column}: ${err.message}`)
      }
    }
  }
  
  console.log('\n🎯 Next Steps:')
  console.log('1. If any columns are missing, you need to run the database migration')
  console.log('2. Go to Supabase SQL Editor: https://supabase.com/dashboard/project/whtmhltwbqctqvlyxgga/sql')
  console.log('3. Copy and run the migration from supabase/migrations/002_role_based_auth.sql')
  console.log('4. After migration, test the signup flow again')
}

checkColumns()
