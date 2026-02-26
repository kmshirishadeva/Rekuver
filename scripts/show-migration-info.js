const fs = require('fs');
const path = require('path');

const migrationFile = path.join(__dirname, '../migrations/012_clean_doctor_onboarding.sql');

console.log('🚀 Clean Doctor Onboarding Migration Helper');
console.log('==========================================');

try {
    // Read the SQL file
    const sql = fs.readFileSync(migrationFile, 'utf8');
    
    console.log('✅ Migration file loaded successfully');
    console.log(`📄 File: ${migrationFile}`);
    console.log(`📊 Size: ${sql.length} characters`);
    
    // Count statements
    const statements = sql
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📋 Found ${statements.length} SQL statements`);
    
    console.log('\n📝 Migration Summary:');
    console.log('   - Drops all existing tables (clean slate)');
    console.log('   - Creates doctor table with NO duplicate fields');
    console.log('   - Only mobile_number field (no phone_number duplicate)');
    console.log('   - Creates 9 additional modular tables');
    console.log('   - Adds proper indexes and triggers');
    console.log('   - No backup tables created');
    
    console.log('\n🔧 How to Run This Migration:');
    console.log('================================');
    console.log('Option 1: Supabase Dashboard');
    console.log('   1. Go to your Supabase project dashboard');
    console.log('   2. Navigate to SQL Editor');
    console.log('   3. Copy and paste the SQL from the migration file');
    console.log('   4. Click "Run" to execute');
    
    console.log('\nOption 2: Supabase CLI (if installed)');
    console.log('   1. Install Supabase CLI: npm install -g supabase');
    console.log('   2. Run: supabase db reset');
    console.log('   3. Or: supabase db push');
    
    console.log('\nOption 3: Manual Execution');
    console.log('   1. Open your database client (pgAdmin, DBeaver, etc.)');
    console.log('   2. Connect to your Supabase database');
    console.log('   3. Copy and paste the SQL from the migration file');
    console.log('   4. Execute the statements');
    
    console.log('\n📁 Migration File Location:');
    console.log(`   ${migrationFile}`);
    
    console.log('\n⚠️  Important Notes:');
    console.log('   - This migration will DROP all existing tables');
    console.log('   - Make sure to backup any important data first');
    console.log('   - The migration creates a clean, duplicate-free structure');
    
    // Show first few lines of the SQL
    console.log('\n📄 First 10 lines of the migration:');
    console.log('====================================');
    const lines = sql.split('\n').slice(0, 10);
    lines.forEach((line, index) => {
        console.log(`${(index + 1).toString().padStart(2, ' ')}: ${line}`);
    });
    
    if (sql.split('\n').length > 10) {
        console.log('   ... (truncated)');
    }
    
} catch (error) {
    console.error('❌ Error reading migration file:', error.message);
    process.exit(1);
}
