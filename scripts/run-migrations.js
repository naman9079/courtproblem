import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get Supabase connection details
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl) {
  console.error('❌ Missing VITE_SUPABASE_URL in .env file');
  process.exit(1);
}

// Extract project ref from URL (e.g., hduxlxxuhptulsagyrlb from https://hduxlxxuhptulsagyrlb.supabase.co)
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)[1];
const connectionString = process.env.DATABASE_URL || `postgresql://postgres:[YOUR-PASSWORD]@db.${projectRef}.supabase.co:5432/postgres`;

console.log('\n⚠️  IMPORTANT: Direct database connection requires your database password.');
console.log('Since we don\'t have the database password in your .env, here are two options:\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('OPTION 1: Run SQL in Supabase Dashboard (EASIEST)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('1. Open: https://supabase.com/dashboard/project/' + projectRef + '/sql');
console.log('2. Click "New Query"');
console.log('3. Copy and paste SQL from these files:\n');

const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations');
const migrationFiles = fs.readdirSync(migrationsDir)
  .filter(f => f.endsWith('.sql'))
  .sort();

migrationFiles.forEach((file, index) => {
  console.log(`   ${index + 1}. ${file}`);
});

console.log('\n4. Run each migration in order\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('OPTION 2: Use This Script with Database Password');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('1. Get your database password from Supabase Dashboard > Settings > Database');
console.log('2. Add to your .env file:');
console.log(`   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.${projectRef}.supabase.co:5432/postgres"`);
console.log('3. Run this script again: node scripts/run-migrations.js\n');

// Only try to connect if DATABASE_URL is set
if (process.env.DATABASE_URL) {
  runMigrations().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

async function runMigrations() {
  const sql = postgres(process.env.DATABASE_URL, {
    ssl: 'require'
  });

  try {
    console.log('🚀 Connecting to database...');
    
    for (const file of migrationFiles) {
      const filePath = path.join(migrationsDir, file);
      console.log(`\n📄 Running migration: ${file}`);
      
      const migrationSQL = fs.readFileSync(filePath, 'utf-8');
      await sql.unsafe(migrationSQL);
      
      console.log(`✅ Migration completed: ${file}`);
    }
    
    console.log('\n✨ All migrations completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.log('\n💡 Please run the SQL manually in Supabase Dashboard (see OPTION 1 above)\n');
  } finally {
    await sql.end();
  }
}
