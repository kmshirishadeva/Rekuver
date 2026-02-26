const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testDatabaseSchema() {
  console.log('🔍 Testing database schema...')
  
  const tables = [
    'hospital',
    'doctor', 
    'doc_hosp',
    'surgery',
    'sug_doc_hos',
    'patient',
    'appointment',
    'surgery_procedure'
  ]
  
  for (const tableName of tables) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1)
      
      if (error) {
        console.log(`❌ ${tableName}: ${error.message}`)
      } else {
        console.log(`✅ ${tableName}: Table exists`)
      }
    } catch (err) {
      console.log(`❌ ${tableName}: ${err.message}`)
    }
  }
  
  console.log('\n📋 If any tables show errors, you need to run the SQL migration in Supabase.')
  console.log('🌐 Go to: https://supabase.com/dashboard/project/whtmhltwbqctqvlyxgga/sql')
}

testDatabaseSchema()
