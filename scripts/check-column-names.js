const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkColumnNames() {
  console.log('🔍 Checking actual column names in patient table...')
  
  try {
    // Try different possible column names
    const possibleColumns = [
      'pid', 'Pid', 'patient_id', 'user_id', 'id', 'ID'
    ]
    
    for (const column of possibleColumns) {
      try {
        const { data, error } = await supabase
          .from('patient')
          .select(column)
          .limit(1)
        
        if (!error) {
          console.log(`✅ Found column: ${column}`)
        } else {
          console.log(`❌ Column ${column}: ${error.message}`)
        }
      } catch (err) {
        console.log(`❌ Column ${column}: ${err.message}`)
      }
    }
    
    // Try to get all columns by selecting everything
    console.log('\n🔍 Trying to get all columns...')
    const { data, error } = await supabase
      .from('patient')
      .select('*')
      .limit(1)
    
    if (error) {
      console.log('❌ Error getting all columns:', error.message)
    } else {
      console.log('✅ All columns accessible')
      if (data && data.length > 0) {
        console.log('📋 Sample record columns:', Object.keys(data[0]))
      } else {
        console.log('📋 Table is empty, but structure is accessible')
      }
    }
    
  } catch (err) {
    console.log('❌ Unexpected error:', err.message)
  }
}

checkColumnNames()
