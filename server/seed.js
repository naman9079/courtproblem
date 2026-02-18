import initSqlJs from 'sql.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import crypto from 'crypto';
import bcrypt from 'bcrypt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'database.db');

console.log('🌱 Seeding database with sample data...\n');

const SQL = await initSqlJs();

if (!fs.existsSync(DB_PATH)) {
  console.error('❌ Database not found. Run "npm run migrate" first.');
  process.exit(1);
}

const filebuffer = fs.readFileSync(DB_PATH);
const db = new SQL.Database(filebuffer);

try {
  // Create sample users
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const judgeId = crypto.randomUUID();
  const lawyerId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  
  // Insert users
  db.run('INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (?, ?, ?)', [judgeId, 'judge@court.gov', hashedPassword]);
  db.run('INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (?, ?, ?)', [lawyerId, 'lawyer@legal.com', hashedPassword]);
  db.run('INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (?, ?, ?)', [userId, 'user@example.com', hashedPassword]);
  
  // Insert profiles
  db.run('INSERT OR IGNORE INTO profiles (user_id, display_name, role) VALUES (?, ?, ?)', [judgeId, 'Justice Sharma', 'judge']);
  db.run('INSERT OR IGNORE INTO profiles (user_id, display_name, role) VALUES (?, ?, ?)', [lawyerId, 'Adv. Patel', 'lawyer']);
  db.run('INSERT OR IGNORE INTO profiles (user_id, display_name, role) VALUES (?, ?, ?)', [userId, 'Rahul Kumar', 'user']);
  
  console.log('✅ Created sample users (judge@court.gov, lawyer@legal.com, user@example.com)');
  console.log('   Password for all: password123\n');
  
  // Create sample cases
  const caseTypes = ['Civil', 'Criminal', 'Family', 'Labour', 'Constitutional'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const statuses = ['Filed', 'In Progress', 'Hearing', 'Adjourned', 'Pending Evidence', 'Under Review', 'Resolved'];
  const phases = ['Initial Filing', 'Evidence Collection', 'Pre-Trial', 'Trial', 'Arguments', 'Judgment', 'Closed'];
  
  const courts = [
    'Supreme Court of India',
    'Delhi High Court',
    'Mumbai High Court',
    'Bangalore District Court',
    'Chennai High Court'
  ];
  
  const sampleCases = [
    { title: 'Property Dispute - Residential Land', type: 'Civil', petitioner: 'Ram Singh', respondent: 'Sharma Builders Pvt Ltd', priority: 'High', daysAgo: 45 },
    { title: 'Criminal Appeal - Section 420 IPC', type: 'Criminal', petitioner: 'State of Maharashtra', respondent: 'Vijay Malhotra', priority: 'Urgent', daysAgo: 120 },
    { title: 'Divorce Petition - Mutual Consent', type: 'Family', petitioner: 'Priya Gupta', respondent: 'Amit Gupta', priority: 'Medium', daysAgo: 30 },
    { title: 'Labour Dispute - Wrongful Termination', type: 'Labour', petitioner: 'Workers Union Local 42', respondent: 'ABC Manufacturing Ltd', priority: 'High', daysAgo: 200 },
    { title: 'PIL - Environmental Protection', type: 'Constitutional', petitioner: 'Green Earth Foundation', respondent: 'State Government', priority: 'Urgent', daysAgo: 90 },
    { title: 'Contract Breach - Business Agreement', type: 'Civil', petitioner: 'Tech Solutions Inc', respondent: 'Digital Corp', priority: 'Medium', daysAgo: 15 },
    { title: 'Theft Case - Section 379 IPC', type: 'Criminal', petitioner: 'State of Delhi', respondent: 'Unknown Accused', priority: 'Low', daysAgo: 5 },
    { title: 'Child Custody Case', type: 'Family', petitioner: 'Sunita Verma', respondent: 'Rajesh Verma', priority: 'High', daysAgo: 60 },
    { title: 'Salary Dispute - Non-Payment', type: 'Labour', petitioner: 'Employees Association', respondent: 'XYZ Company', priority: 'Medium', daysAgo: 100 },
    { title: 'Land Acquisition Appeal', type: 'Civil', petitioner: 'Farmers Collective', respondent: 'State Authority', priority: 'High', daysAgo: 250 },
    { title: 'Fraud Case - Financial', type: 'Criminal', petitioner: 'Bank of India', respondent: 'Ponzi Schemes Ltd', priority: 'Urgent', daysAgo: 180 },
    { title: 'Maintenance Petition', type: 'Family', petitioner: 'Kavita Sharma', respondent: 'Mohan Sharma', priority: 'Medium', daysAgo: 40 },
    { title: 'Provident Fund Dispute', type: 'Labour', petitioner: 'Retired Employees', respondent: 'Old Company Ltd', priority: 'Low', daysAgo: 150 },
    { title: 'Right to Information Appeal', type: 'Constitutional', petitioner: 'RTI Activist Group', respondent: 'Government Department', priority: 'Medium', daysAgo: 75 },
    { title: 'Property Tax Dispute', type: 'Civil', petitioner: 'Society Welfare', respondent: 'Municipal Corporation', priority: 'Low', daysAgo: 20 },
  ];
  
  let caseCount = 0;
  
  for (const caseData of sampleCases) {
    const caseId = crypto.randomUUID();
    const caseNumber = `CASE-2025-${String(caseCount + 1000).padStart(5, '0')}`;
    const filingDate = new Date();
    filingDate.setDate(filingDate.getDate() - caseData.daysAgo);
    const filingDateStr = filingDate.toISOString().split('T')[0];
    
    const statusIndex = Math.floor(Math.random() * statuses.length);
    const status = statuses[statusIndex];
    const phase = statusIndex < phases.length ? phases[statusIndex] : phases[0];
    const court = courts[Math.floor(Math.random() * courts.length)];
    const isDelayFlagged = caseData.daysAgo > 180 ? 1 : 0;
    const resolvedAt = status === 'Resolved' ? new Date().toISOString() : null;
    
    db.run(`
      INSERT INTO cases (
        id, case_number, title, type, court, petitioner, respondent, 
        description, filing_date, priority, status, current_phase,
        filed_by, assigned_judge, assigned_lawyer, is_delay_flagged, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      caseId, caseNumber, caseData.title, caseData.type, court,
      caseData.petitioner, caseData.respondent,
      `Detailed description for ${caseData.title}`,
      filingDateStr, caseData.priority, status, phase,
      userId, judgeId, lawyerId, isDelayFlagged, resolvedAt
    ]);
    
    // Add hearings for each case
    if (status !== 'Filed') {
      const hearingDate = new Date(filingDate);
      hearingDate.setDate(hearingDate.getDate() + 30);
      
      const hearingId = crypto.randomUUID();
      db.run(`
        INSERT INTO hearings (
          id, case_id, hearing_date, hearing_type, courtroom, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        hearingId, caseId, hearingDate.toISOString(),
        'Initial', `Court Room ${Math.floor(Math.random() * 10) + 1}`,
        'Completed', 'Initial hearing completed successfully'
      ]);
    }
    
    // Add evidence for some cases
    if (Math.random() > 0.5) {
      const evidenceId = crypto.randomUUID();
      db.run(`
        INSERT INTO evidence (
          id, case_id, title, description, type, status, submitted_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        evidenceId, caseId, 'Documentary Evidence', 
        'Supporting documents and affidavits',
        'Document', 'Submitted', lawyerId
      ]);
    }
    
    // Add notification
    const notificationId = crypto.randomUUID();
    db.run(`
      INSERT INTO notifications (
        id, user_id, case_id, type, title, message, is_read
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      notificationId, userId, caseId, 'case_update',
      `Case ${caseNumber} Update`,
      `Your case "${caseData.title}" status: ${status}`,
      Math.random() > 0.3 ? 1 : 0
    ]);
    
    // Add case activity
    const activityId = crypto.randomUUID();
    db.run(`
      INSERT INTO case_activities (
        id, case_id, user_id, activity_type, description
      ) VALUES (?, ?, ?, ?, ?)
    `, [
      activityId, caseId, userId, 'case_filed',
      `Case filed: ${caseData.title}`
    ]);
    
    caseCount++;
  }
  
  console.log(`✅ Created ${caseCount} sample cases with hearings, evidence, and notifications\n`);
  
  // Save database
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
  
  console.log('✨ Database seeded successfully!\n');
  console.log('📊 Summary:');
  console.log(`   - Users: 3 (judge, lawyer, user)`);
  console.log(`   - Cases: ${caseCount}`);
  console.log(`   - Hearings: ${caseCount - 1}+`);
  console.log(`   - Evidence: ~${Math.floor(caseCount / 2)}`);
  console.log(`   - Notifications: ${caseCount}\n`);
  console.log('🔑 Login with:');
  console.log('   Email: user@example.com');
  console.log('   Password: password123\n');

} catch (error) {
  console.error('❌ Seeding failed:', error.message);
  process.exit(1);
} finally {
  db.close();
}
