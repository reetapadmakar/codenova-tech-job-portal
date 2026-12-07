const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { body, validationResult, param } = require('express-validator');
const validator = require('validator');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite DB
const seedSampleJobs = () => {
  db.get('SELECT COUNT(*) as count FROM jobs', (err, row) => {
    if (err) { console.error('Failed to count jobs', err); return; }
    if (row.count === 0) {
      const sampleJobs = [
        {
          title: 'Frontend Engineer',
          company: 'TechCorp',
          location: 'Remote',
          salary_range: '$70k-$90k',
          employment_type: 'Remote',
          tech_tags: 'React,JavaScript,HTML,CSS',
          description: 'Build modern web interfaces using React.'
        },
        {
          title: 'Backend Developer',
          company: 'DataSolutions',
          location: 'San Francisco, CA',
          salary_range: '$100k-$130k',
          employment_type: 'Hybrid',
          tech_tags: 'Node.js,Express,SQLite',
          description: 'Develop REST APIs and manage databases.'
        },
        {
          title: 'Full Stack Engineer',
          company: 'InnovateX',
          location: 'Austin, TX',
          salary_range: '$90k-$115k',
          employment_type: 'On-site',
          tech_tags: 'React,Node.js,SQL',
          description: 'Work on both frontend and backend features.'
        }
      ];
      const stmt = db.prepare(`INSERT INTO jobs (title, company, location, salary_range, employment_type, tech_tags, description) VALUES (?,?,?,?,?,?,?)`);
      sampleJobs.forEach(job => {
        stmt.run(job.title, job.company, job.location, job.salary_range, job.employment_type, job.tech_tags, job.description);
      });
      stmt.finalize(() => console.log('Seeded sample jobs'));
    }
  });
};
const fs = require('fs');
const dbPath = path.resolve(__dirname, 'data', 'jobs.db');
// Ensure data directory exists
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  }
  console.log('Connected to SQLite DB');
});

// Create tables if not exist
const initDb = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      salary_range TEXT NOT NULL,
      employment_type TEXT NOT NULL,
      tech_tags TEXT,
      description TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL,
      applicant_name TEXT NOT NULL,
      email TEXT NOT NULL,
      portfolio_url TEXT,
      resume_url TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);
};

initDb();

// Helper to validate URLs
const isValidUrl = (url) => {
  return validator.isURL(url, { require_protocol: true });
};

// Routes
// Create a job
app.post('/api/jobs', [
  body('title').notEmpty(),
  body('company').notEmpty(),
  body('location').notEmpty(),
  body('salary_range').notEmpty(),
  body('employment_type').isIn(['Remote', 'Hybrid', 'On-site']),
  body('description').notEmpty(),
  body('tech_tags').optional().isString()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { title, company, location, salary_range, employment_type, tech_tags, description } = req.body;
  const stmt = db.prepare(`INSERT INTO jobs (title, company, location, salary_range, employment_type, tech_tags, description) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  stmt.run(title, company, location, salary_range, employment_type, tech_tags || '', description, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID });
  });
});

// Get all jobs
app.get('/api/jobs', (req, res) => {
  db.all('SELECT * FROM jobs', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get single job
app.get('/api/jobs/:id', [param('id').isInt()], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = req.params.id;
  db.get('SELECT * FROM jobs WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Job not found' });
    res.json(row);
  });
});

// Update job
app.put('/api/jobs/:id', [
  param('id').isInt(),
  body('title').optional().notEmpty(),
  body('company').optional().notEmpty(),
  body('location').optional().notEmpty(),
  body('salary_range').optional().notEmpty(),
  body('employment_type').optional().isIn(['Remote', 'Hybrid', 'On-site']),
  body('description').optional().notEmpty(),
  body('tech_tags').optional().isString()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = req.params.id;
  const fields = [];
  const values = [];
  ['title','company','location','salary_range','employment_type','tech_tags','description'].forEach(f => {
    if (req.body[f] !== undefined) {
      fields.push(`${f} = ?`);
      values.push(req.body[f]);
    }
  });
  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
  values.push(id);
  const sql = `UPDATE jobs SET ${fields.join(', ')} WHERE id = ?`;
  db.run(sql, values, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

// Delete job
app.delete('/api/jobs/:id', [param('id').isInt()], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = req.params.id;
  db.run('DELETE FROM jobs WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Submit application
app.post('/api/jobs/:id/apply', [
  param('id').isInt(),
  body('applicant_name').notEmpty(),
  body('email').isEmail(),
  body('portfolio_url').optional().custom(isValidUrl),
  body('resume_url').optional().custom(isValidUrl)
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const jobId = req.params.id;
  // Verify job exists
  db.get('SELECT id FROM jobs WHERE id = ?', [jobId], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Job not found' });
    const { applicant_name, email, portfolio_url, resume_url } = req.body;
    const stmt = db.prepare(`INSERT INTO applications (job_id, applicant_name, email, portfolio_url, resume_url) VALUES (?, ?, ?, ?, ?)`);
    stmt.run(jobId, applicant_name, email, portfolio_url || '', resume_url || '', function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    });
  });
});

// Get applications for a job
app.get('/api/jobs/:id/applications', [param('id').isInt()], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const jobId = req.params.id;
  db.all('SELECT * FROM applications WHERE job_id = ?', [jobId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

seedSampleJobs();
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}
module.exports = { app, db };


