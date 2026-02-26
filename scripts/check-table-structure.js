const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkTableStructure() {
  console.log('🔍 Checking patient table structure...')
  
  try {
    // Try to get table info by selecting with limit 0
    const { data, error } = await supabase
      .from('patient')
      .select('*')
      .limit(0)
    
    if (error) {
      console.log('❌ Error accessing patient table:', error.message)
      console.log('Error details:', error)
    } else {
      console.log('✅ Patient table accessible')
    }
    
    // Try to insert a test record to see the exact error
    console.log('\n🧪 Testing patient record insertion...')
    const testUserId = 'aa33e953-ef96-47f8-bf27-679ffc5f51e1' // Your user ID
    
    const { data: insertData, error: insertError } = await supabase
      .from('patient')
      .insert({
        pid: testUserId,
        full_name: 'Test User',
        contact_number: '1234567890'
      })
      .select()
    
    if (insertError) {
      console.log('❌ Insert error:', insertError.message)
      console.log('Error details:', insertError)
    } else {
      console.log('✅ Patient record inserted successfully:', insertData)
    }
    
  } catch (err) {
    console.log('❌ Unexpected error:', err.message)
  }
}

checkTableStructure()
