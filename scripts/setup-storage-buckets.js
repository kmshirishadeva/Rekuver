/**
 * Script to create Supabase Storage buckets for the Rekuver application
 * Run this script once to set up all required storage buckets
 * 
 * Usage: node scripts/setup-storage-buckets.js
 */

const { createClient } = require('@supabase/supabase-js')
const dotenv = require('dotenv')
const path = require('path')
const fs = require('fs')

// Try multiple possible locations for .env.local
const possibleEnvPaths = [
  path.join(__dirname, '../.env.local'),        // rekuver-app/.env.local
  path.join(__dirname, '../../.env.local'),      // .env.local in parent
  path.join(process.cwd(), '.env.local'),       // .env.local in current working directory
  path.join(process.cwd(), '..', '.env.local'), // .env.local one level up
]

// Find and load the .env.local file
let envLoaded = false
let envPath = null

for (const envPathOption of possibleEnvPaths) {
  if (fs.existsSync(envPathOption)) {
    const result = dotenv.config({ path: envPathOption })
    if (!result.error) {
      envLoaded = true
      envPath = envPathOption
      console.log(`✓ Found .env.local at: ${envPathOption}`)
      break
    }
  }
}

if (!envLoaded) {
  console.error('❌ Could not find .env.local file in any of these locations:')
  possibleEnvPaths.forEach(p => console.error(`   - ${p}`))
  console.error('\nPlease ensure your .env.local file exists with the following variables:')
  console.error('   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url')
  console.error('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key')
  process.exit(1)
}

// Load environment variables (also try .env as fallback)
dotenv.config({ path: path.join(__dirname, '../.env') })
dotenv.config({ path: path.join(process.cwd(), '.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
// Check for both possible variable names (with and without NEXT_PUBLIC_ prefix)
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

// Debug: Show what we found
console.log('\n📋 Environment Variables Check:')
console.log(`   NEXT_PUBLIC_SUPABASE_URL: ${supabaseUrl ? '✓ Found' : '❌ Missing'}`)

// Check which service key variable exists
const hasServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const hasPublicServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

if (hasPublicServiceKey && !hasServiceKey) {
  console.log(`   SUPABASE_SERVICE_ROLE_KEY: ❌ Missing`)
  console.log(`   NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: ⚠️  Found (but not recommended)`)
  console.warn('\n⚠️  WARNING: You are using NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY')
  console.warn('   This is a SECURITY RISK! The service role key should NEVER be exposed to the client.')
  console.warn('   Please rename it to SUPABASE_SERVICE_ROLE_KEY (without NEXT_PUBLIC_ prefix)')
  console.warn('   The NEXT_PUBLIC_ prefix makes variables available to browser/client-side code.')
} else if (hasServiceKey) {
  console.log(`   SUPABASE_SERVICE_ROLE_KEY: ✓ Found`)
} else {
  console.log(`   SUPABASE_SERVICE_ROLE_KEY: ❌ Missing`)
  console.log(`   NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: ❌ Missing`)
}

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('\n❌ Missing required environment variables:')
  if (!supabaseUrl) {
    console.error('   - NEXT_PUBLIC_SUPABASE_URL')
  }
  if (!supabaseServiceKey) {
    console.error('   - SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY)')
  }
  console.error(`\nPlease check your .env.local file at: ${envPath}`)
  console.error('\nExpected format:')
  console.error('   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co')
  console.error('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here')
  console.error('\n⚠️  IMPORTANT: Do NOT use NEXT_PUBLIC_ prefix for SUPABASE_SERVICE_ROLE_KEY!')
  console.error('   It should be a server-side only secret.')
  console.error('\n💡 Tip: You can find your Service Role Key in Supabase Dashboard:')
  console.error('   Settings → API → service_role key (secret)')
  process.exit(1)
}

// Create Supabase client with service role key (has admin privileges)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// Define all buckets needed for the application
const buckets = [
  {
    name: 'patient-documents',
    description: 'Patient documents including prescriptions, lab reports, and medical records',
    public: false, // Private bucket - files require authentication
    fileSizeLimit: 5242880, // 5MB in bytes
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
  },
  {
    name: 'patient-photos',
    description: 'Patient profile photos',
    public: true, // Public bucket - profile photos can be accessed directly
    fileSizeLimit: 5242880, // 5MB in bytes
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/jpg']
  },
  {
    name: 'doctor-photos',
    description: 'Doctor profile photos',
    public: true, // Public bucket - profile photos can be accessed directly
    fileSizeLimit: 2097152, // 2MB in bytes
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/jpg']
  },
  {
    name: 'doctor-documents',
    description: 'Doctor documents including certificates, registration documents, and qualifications',
    public: false, // Private bucket - sensitive documents
    fileSizeLimit: 10485760, // 10MB in bytes
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
  },
  {
    name: 'lab-reports',
    description: 'Lab test reports and results',
    public: false, // Private bucket - sensitive medical data
    fileSizeLimit: 10485760, // 10MB in bytes
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
  }
]

async function createBucket(bucketConfig) {
  const { name, public: isPublic, description } = bucketConfig

  try {
    // Check if bucket already exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()
    
    if (listError) {
      console.error(`❌ Error listing buckets: ${listError.message}`)
      return false
    }

    const bucketExists = buckets.some(bucket => bucket.name === name)

    if (bucketExists) {
      console.log(`✓ Bucket "${name}" already exists`)
      return true
    }

    // Create the bucket
    const { data, error } = await supabase.storage.createBucket(name, {
      public: isPublic,
      fileSizeLimit: bucketConfig.fileSizeLimit,
      allowedMimeTypes: bucketConfig.allowedMimeTypes
    })

    if (error) {
      // If bucket already exists, that's okay
      if (error.message.includes('already exists') || error.message.includes('duplicate')) {
        console.log(`✓ Bucket "${name}" already exists`)
        return true
      }
      console.error(`❌ Error creating bucket "${name}": ${error.message}`)
      return false
    }

    console.log(`✓ Created bucket "${name}"`)
    console.log(`  Description: ${description}`)
    console.log(`  Public: ${isPublic ? 'Yes' : 'No'}`)
    return true
  } catch (error) {
    console.error(`❌ Unexpected error creating bucket "${name}": ${error.message}`)
    return false
  }
}

async function setupStorageBuckets() {
  console.log('🚀 Setting up Supabase Storage buckets...\n')

  let successCount = 0
  let failCount = 0

  for (const bucket of buckets) {
    const success = await createBucket(bucket)
    if (success) {
      successCount++
    } else {
      failCount++
    }
    console.log('') // Empty line between buckets
  }

  console.log('📊 Summary:')
  console.log(`   ✓ Successfully created/verified: ${successCount} buckets`)
  if (failCount > 0) {
    console.log(`   ❌ Failed: ${failCount} buckets`)
  }
  console.log('\n✨ Storage setup complete!')
}

// Run the setup
setupStorageBuckets()
  .then(() => {
    console.log('\n✅ All buckets are ready to use!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error)
    process.exit(1)
  })

