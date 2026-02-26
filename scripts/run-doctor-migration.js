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

async function runMigration() {
  try {
    console.log('🚀 Starting doctor table creation...')
    
    // Read the quick migration file
    const migrationPath = path.join(__dirname, 'create-doctor-table-quick.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    console.log('📄 Running migration SQL...')
    
    // Execute the migration
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL })
    
    if (error) {
      console.error('❌ Migration failed:', error)
      
      // Try alternative approach - execute SQL directly
      console.log('🔄 Trying alternative approach...')
      
      // Split SQL into individual statements and execute them
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
      
      for (const statement of statements) {
        if (statement.trim()) {
          console.log(`Executing: ${statement.substring(0, 50)}...`)
          const { error: stmtError } = await supabase.rpc('exec_sql', { sql: statement })
          if (stmtError) {
            console.error(`Statement failed: ${stmtError.message}`)
          } else {
            console.log('✅ Statement executed successfully')
          }
        }
      }
    } else {
      console.log('✅ Migration completed successfully!')
    }
    
    // Verify the table was created
    console.log('🔍 Verifying table structure...')
    const { data: tableData, error: tableError } = await supabase
      .from('doctor')
      .select('Doc_id, full_name, regno, email, phone_number, password, created_at')
      .limit(1)
    
    if (tableError) {
      console.error('❌ Table verification failed:', tableError)
    } else {
      console.log('✅ Doctor table verified and ready!')
      console.log('📋 Table columns:', Object.keys(tableData[0] || {}))
    }
    
  } catch (err) {
    console.error('❌ Migration error:', err)
  }
}

// Check if we're running this script directly
if (require.main === module) {
  runMigration()
}

module.exports = { runMigration }
