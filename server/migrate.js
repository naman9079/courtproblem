import initSqlJs from 'sql.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'database.db');

console.log('🚀 Running database migrations...\n');

const SQL = await initSqlJs();
let db;

// Load existing database or create new one
if (fs.existsSync(DB_PATH)) {
  const filebuffer = fs.readFileSync(DB_PATH);
  db = new SQL.Database(filebuffer);
  console.log('📂 Loaded existing database\n');
} else {
  db = new SQL.Database();
  console.log('📝 Creating new database\n');
}

try {
  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON;');

  // Create profiles table
  db.run(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT NOT NULL UNIQUE,
      display_name TEXT,
      avatar_url TEXT,
      designation TEXT,
      role TEXT DEFAULT 'user' CHECK (role IN ('user', 'lawyer', 'judge', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Created profiles table');

  // Create users table (for auth)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Created users table');

  // Create cases table
  db.run(`
    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      case_number TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('Civil', 'Criminal', 'Family', 'Labour', 'Constitutional', 'Other')),
      court TEXT NOT NULL,
      petitioner TEXT NOT NULL,
      respondent TEXT NOT NULL,
      description TEXT,
      filing_date DATE NOT NULL,
      priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
      status TEXT DEFAULT 'Filed' CHECK (status IN ('Filed', 'In Progress', 'Hearing', 'Adjourned', 'Pending Evidence', 'Under Review', 'Resolved', 'Dismissed')),
      current_phase TEXT DEFAULT 'Initial Filing' CHECK (current_phase IN ('Initial Filing', 'Evidence Collection', 'Pre-Trial', 'Trial', 'Arguments', 'Judgment', 'Appeal', 'Closed')),
      filed_by TEXT REFERENCES users(id),
      assigned_judge TEXT REFERENCES users(id),
      assigned_lawyer TEXT REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME,
      is_delay_flagged INTEGER DEFAULT 0,
      delay_reason TEXT
    );
  `);
  console.log('✅ Created cases table');

  // Create hearings table
  db.run(`
    CREATE TABLE IF NOT EXISTS hearings (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      hearing_date DATETIME NOT NULL,
      hearing_type TEXT CHECK (hearing_type IN ('Initial', 'Evidence', 'Arguments', 'Final', 'Status Update', 'Other')),
      courtroom TEXT,
      judge_id TEXT REFERENCES users(id),
      status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Adjourned', 'Cancelled')),
      notes TEXT,
      outcome TEXT,
      next_hearing_date DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Created hearings table');

  // Create evidence table
  db.run(`
    CREATE TABLE IF NOT EXISTS evidence (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT CHECK (type IN ('Document', 'Physical', 'Digital', 'Testimony', 'Expert Opinion', 'Other')),
      status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Submitted', 'Verified', 'Accepted', 'Rejected')),
      file_url TEXT,
      submitted_by TEXT REFERENCES users(id),
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      verified_by TEXT REFERENCES users(id),
      verified_at DATETIME,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Created evidence table');

  // Create notifications table
  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      case_id TEXT REFERENCES cases(id) ON DELETE CASCADE,
      hearing_id TEXT REFERENCES hearings(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('hearing', 'case_update', 'evidence_submitted', 'case_assigned', 'deadline', 'adjournment', 'resolution')),
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      scheduled_for DATETIME
    );
  `);
  console.log('✅ Created notifications table');

  // Create case_activities table
  db.run(`
    CREATE TABLE IF NOT EXISTS case_activities (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id),
      activity_type TEXT NOT NULL,
      description TEXT NOT NULL,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Created case_activities table');

  // Create case_assignments table
  db.run(`
    CREATE TABLE IF NOT EXISTS case_assignments (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('lawyer', 'co-lawyer', 'observer')),
      assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      assigned_by TEXT REFERENCES users(id),
      UNIQUE(case_id, user_id)
    );
  `);
  console.log('✅ Created case_assignments table');

  // Create indexes
  db.run('CREATE INDEX IF NOT EXISTS idx_cases_filed_by ON cases(filed_by);');
  db.run('CREATE INDEX IF NOT EXISTS idx_cases_assigned_judge ON cases(assigned_judge);');
  db.run('CREATE INDEX IF NOT EXISTS idx_cases_assigned_lawyer ON cases(assigned_lawyer);');
  db.run('CREATE INDEX IF NOT EXISTS idx_hearings_case_id ON hearings(case_id);');
  db.run('CREATE INDEX IF NOT EXISTS idx_evidence_case_id ON evidence(case_id);');
  db.run('CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);');
  db.run('CREATE INDEX IF NOT EXISTS idx_case_activities_case_id ON case_activities(case_id);');
  console.log('✅ Created indexes');

  // Save database to file
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);

  console.log('\n✨ All migrations completed successfully!\n');
  console.log(`📊 Database created at: ${DB_PATH}\n`);

} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
} finally {
  db.close();
}
