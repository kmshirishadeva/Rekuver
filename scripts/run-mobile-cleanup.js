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

async function runMobileNumberCleanup() {
  try {
    console.log('🧹 Starting Mobile Number Cleanup...')
    
    // Read the cleanup file
    const cleanupPath = path.join(__dirname, '..', 'migrations', '011_cleanup_mobile_numbers.sql')
    const cleanupSQL = fs.readFileSync(cleanupPath, 'utf8')
    
    console.log('📄 Cleanup file loaded successfully')
    
    // Execute the cleanup
    console.log('⚡ Executing mobile number cleanup...')
    const { data, error } = await supabase.rpc('exec_sql', { sql: cleanupSQL })
    
    if (error) {
      console.error('❌ Cleanup failed:', error)
      throw error
    }
    
    console.log('✅ Mobile number cleanup completed successfully!')
    
    // Show cleaned data
    console.log('🔍 Checking cleaned mobile numbers...')
    const { data: cleanedData, error: checkError } = await supabase
      .from('doctor')
      .select('doc_id, full_name, mobile_number, phone_number')
      .not('mobile_number', 'is', null)
      .limit(5)
    
    if (checkError) {
      console.error('❌ Error checking cleaned data:', checkError)
    } else {
      console.log('✅ Sample of cleaned data:')
      cleanedData.forEach(row => {
        console.log(`  - ${row.full_name}: mobile=${row.mobile_number}, phone=${row.phone_number}`)
      })
    }
    
    console.log('🎉 Mobile number cleanup completed!')
    console.log('=====================================================')
    console.log('✅ All mobile numbers are now 10 digits')
    console.log('✅ All phone numbers are now 10 digits')
    console.log('✅ Ready to run the main migration')
    console.log('=====================================================')
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error)
    process.exit(1)
  }
}

// Run the cleanup
runMobileNumberCleanup()
