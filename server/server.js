import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { initDatabase, run, get, all, saveDatabase } from './db.js';
import crypto from 'crypto';

const app = express();
const JWT_SECRET = 'your-secret-key-change-in-production';

// Initialize database
await initDatabase();

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// ==================== AUTH ROUTES ====================

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, displayName, role = 'user' } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    
    run('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)', [userId, email, hashedPassword]);
    run('INSERT INTO profiles (user_id, display_name, role) VALUES (?, ?, ?)', [userId, displayName || email, role]);
    
    const token = jwt.sign({ userId, email, role }, JWT_SECRET);
    
    res.json({ 
      user: { id: userId, email, role, display_name: displayName || email },
      token 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });
    
    const profile = get('SELECT * FROM profiles WHERE user_id = ?', [user.id]);
    const token = jwt.sign({ userId: user.id, email: user.email, role: profile?.role || 'user' }, JWT_SECRET);
    
    res.json({ 
      user: { id: user.id, email: user.email, role: profile?.role || 'user', ...profile },
      token 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== CASES ROUTES ====================

// Get all cases
app.get('/api/cases', authenticateToken, (req, res) => {
  try {
    const cases = all('SELECT * FROM cases ORDER BY created_at DESC');
    res.json(cases);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single case
app.get('/api/cases/:id', authenticateToken, (req, res) => {
  try {
    const caseData = get('SELECT * FROM cases WHERE id = ?', [req.params.id]);
    if (!caseData) return res.status(404).json({ error: 'Case not found' });
    res.json(caseData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create case
app.post('/api/cases', authenticateToken, (req, res) => {
  try {
    const { 
      title, type, court, petitioner, respondent, description, 
      filing_date, priority = 'Medium' 
    } = req.body;
    
    const case_number = 'CASE-' + Date.now();
    const id = crypto.randomUUID();
    
    run(`
      INSERT INTO cases (
        id, case_number, title, type, court, petitioner, respondent, 
        description, filing_date, priority, filed_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, case_number, title, type, court, petitioner, respondent, description, filing_date, priority, req.user.userId]);
    
    const newCase = get('SELECT * FROM cases WHERE id = ?', [id]);
    res.status(201).json(newCase);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update case
app.patch('/api/cases/:id', authenticateToken, (req, res) => {
  try {
    const updates = Object.keys(req.body).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(req.body), req.params.id];
    
    run(`UPDATE cases SET ${updates}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
    
    const updated = get('SELECT * FROM cases WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== HEARINGS ROUTES ====================

// Get hearings for a case
app.get('/api/cases/:caseId/hearings', authenticateToken, (req, res) => {
  try {
    const hearings = all('SELECT * FROM hearings WHERE case_id = ? ORDER BY hearing_date DESC', [req.params.caseId]);
    res.json(hearings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create hearing
app.post('/api/hearings', authenticateToken, (req, res) => {
  try {
    const { case_id, hearing_date, hearing_type, courtroom, notes } = req.body;
    const id = crypto.randomUUID();
    
    run(`
      INSERT INTO hearings (id, case_id, hearing_date, hearing_type, courtroom, notes, judge_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, case_id, hearing_date, hearing_type, courtroom, notes, req.user.userId]);
    
    const hearing = get('SELECT * FROM hearings WHERE id = ?', [id]);
    res.status(201).json(hearing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== EVIDENCE ROUTES ====================

// Get evidence for a case
app.get('/api/cases/:caseId/evidence', authenticateToken, (req, res) => {
  try {
    const evidence = all('SELECT * FROM evidence WHERE case_id = ? ORDER BY created_at DESC', [req.params.caseId]);
    res.json(evidence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit evidence
app.post('/api/evidence', authenticateToken, (req, res) => {
  try {
    const { case_id, title, description, type, file_url } = req.body;
    const id = crypto.randomUUID();
    
    run(`
      INSERT INTO evidence (id, case_id, title, description, type, file_url, submitted_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, case_id, title, description, type, file_url, req.user.userId]);
    
    const evidence = get('SELECT * FROM evidence WHERE id = ?', [id]);
    res.status(201).json(evidence);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== NOTIFICATIONS ROUTES ====================

// Get user notifications
app.get('/api/notifications', authenticateToken, (req, res) => {
  try {
    const notifications = all(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.userId]
    );
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
app.patch('/api/notifications/:id/read', authenticateToken, (req, res) => {
  try {
    run('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== ACTIVITY LOG ROUTES ====================

// Get case activities
app.get('/api/cases/:caseId/activities', authenticateToken, (req, res) => {
  try {
    const activities = all(
      'SELECT * FROM case_activities WHERE case_id = ? ORDER BY created_at DESC',
      [req.params.caseId]
    );
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STATS ROUTES ====================

// Get case statistics
app.get('/api/stats', authenticateToken, (req, res) => {
  try {
    const total = get('SELECT COUNT(*) as count FROM cases');
    const pending = get("SELECT COUNT(*) as count FROM cases WHERE status != 'Resolved'");
    const resolved = get("SELECT COUNT(*) as count FROM cases WHERE status = 'Resolved'");
    const delayed = get('SELECT COUNT(*) as count FROM cases WHERE is_delay_flagged = 1');
    const highPriority = get("SELECT COUNT(*) as count FROM cases WHERE priority IN ('High', 'Urgent')");
    
    // Calculate average case age for pending cases
    const cases = all("SELECT filing_date FROM cases WHERE status != 'Resolved' AND status != 'Dismissed'");
    let avgCaseAge = 0;
    if (cases.length > 0) {
      const now = new Date();
      const ages = cases.map(c => {
        const filingDate = new Date(c.filing_date);
        const diffTime = Math.abs(now - filingDate);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      });
      avgCaseAge = Math.round(ages.reduce((a, b) => a + b, 0) / ages.length);
    }
    
    const typeDistribution = all('SELECT type, COUNT(*) as count FROM cases GROUP BY type');
    
    res.json({
      totalCases: total?.count || 0,
      pendingCases: pending?.count || 0,
      resolvedCases: resolved?.count || 0,
      delayedCases: delayed?.count || 0,
      delayFlaggedCases: delayed?.count || 0,
      highPriorityCases: highPriority?.count || 0,
      avgCaseAge,
      typeDistribution
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database ready\n`);
});
