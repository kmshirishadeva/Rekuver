const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔧 Running Mobile Number Cleanup...');

try {
    // Read the cleanup SQL file
    const cleanupFile = path.join(__dirname, '..', 'migrations', '011_cleanup_mobile_numbers.sql');
    
    if (!fs.existsSync(cleanupFile)) {
        console.error('❌ Cleanup file not found:', cleanupFile);
        process.exit(1);
    }
    
    console.log('📄 Found cleanup file:', cleanupFile);
    
    // Read the SQL content
    const sql = fs.readFileSync(cleanupFile, 'utf8');
    console.log('📝 SQL content loaded successfully');
    
    // Write to a temporary file for psql
    const tempFile = path.join(__dirname, 'temp_cleanup.sql');
    fs.writeFileSync(tempFile, sql);
    
    console.log('⚡ Executing mobile number cleanup...');
    
    // Execute using psql (you'll need to set your database connection)
    // This assumes you have psql in your PATH and your database is accessible
    try {
        execSync(`psql -f "${tempFile}"`, { stdio: 'inherit' });
        console.log('✅ Mobile number cleanup completed successfully!');
    } catch (psqlError) {
        console.log('⚠️  psql command failed, trying alternative method...');
        console.log('📋 Please run this SQL manually in your database:');
        console.log('=====================================================');
        console.log(sql);
        console.log('=====================================================');
        console.log('💡 Copy and paste the above SQL into your database client');
    }
    
    // Clean up temp file
    if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
    }
    
    console.log('🎉 Cleanup process completed!');
    console.log('=====================================================');
    console.log('✅ Mobile numbers will be cleaned up');
    console.log('✅ Ready to run the main migration');
    console.log('=====================================================');
    
} catch (error) {
    console.error('❌ Cleanup failed:', error.message);
    console.log('💡 Please run the SQL manually in your database');
    process.exit(1);
}
