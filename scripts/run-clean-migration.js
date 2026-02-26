const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const migrationFile = path.join(__dirname, '../migrations/012_clean_doctor_onboarding.sql');

console.log(`Running clean doctor onboarding migration: ${migrationFile}`);

try {
    const sql = fs.readFileSync(migrationFile, 'utf8');
    
    // Using psql command line tool to execute the SQL file
    // You can set environment variables or use .pgpass file
    const command = `psql -h ${process.env.PGHOST || 'localhost'} -U ${process.env.PGUSER || 'postgres'} -d ${process.env.PGDATABASE || 'postgres'} -p ${process.env.PGPORT || '5432'} -a -f "${migrationFile}"`;
    
    console.log('Executing command:', command);
    execSync(command, { stdio: 'inherit' });
    
    console.log('✅ Clean doctor onboarding migration completed successfully!');
    console.log('📋 Summary:');
    console.log('   - Dropped all existing tables (clean slate)');
    console.log('   - Created doctor table with NO duplicate fields');
    console.log('   - Only mobile_number field (no phone_number duplicate)');
    console.log('   - Created 9 additional modular tables');
    console.log('   - Added proper indexes and triggers');
    console.log('   - No backup tables created');
    
} catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('💡 Make sure PostgreSQL is running and credentials are correct');
    console.error('💡 You can set environment variables: PGHOST, PGUSER, PGDATABASE, PGPORT');
    process.exit(1);
}
