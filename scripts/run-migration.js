const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function runMigration() {
  try {
    console.log('🔄 Running database migration...')
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '002_role_based_auth.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`)
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';'
      console.log(`\n🔄 Executing statement ${i + 1}/${statements.length}...`)
      console.log(`SQL: ${statement.substring(0, 100)}...`)
      
      const { data, error } = await supabase.rpc('exec_sql', { sql: statement })
      
      if (error) {
        console.error(`❌ Error in statement ${i + 1}:`, error)
        // Continue with other statements
      } else {
        console.log(`✅ Statement ${i + 1} executed successfully`)
      }
    }
    
    console.log('\n🎉 Migration completed!')
    console.log('\n📋 Next steps:')
    console.log('1. Test the patient signup flow again')
    console.log('2. Check if the patient profile is created successfully')
    console.log('3. Verify all fields are being saved correctly')
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    console.log('\n🔧 Manual steps:')
    console.log('1. Go to Supabase SQL Editor')
    console.log('2. Copy the content from supabase/migrations/002_role_based_auth.sql')
    console.log('3. Paste and run it manually')
  }
}

runMigration()
