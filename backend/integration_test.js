// Integration tests for Tech Job Board backend
// Run with: npm test (script added to package.json)
// Requires Node >=18 for built‑in fetch

const { spawn } = require('child_process');
const path = require('path');
const dbPath = path.resolve(__dirname, 'data', 'jobs.db');

// Helper to wait a given time
function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Wait for server to emit "Server listening" line
function waitForServer(proc) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server start timeout')), 8000);
    proc.stdout.on('data', (data) => {
      if (data.toString().includes('Server listening')) {
        clearTimeout(timeout);
        resolve();
      }
    });
    proc.stderr.on('data', (data) => {
      clearTimeout(timeout);
      reject(new Error('Server error: ' + data.toString()));
    });
  });
}

async function runTests() {
  console.log('--- Starting integration tests ---');
  const server = spawn('node', ['server.js'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => console.log('[server]', d.toString().trim()));
  server.stderr.on('data', (d) => console.error('[server]', d.toString().trim()));

  await waitForServer(server);
  const base = 'http://127.0.0.1:5000/api';

  // 1. Get initial jobs (seeded)
  const initialRes = await fetch(`${base}/jobs`);
  const initialJobs = await initialRes.json();
  console.log('Initial jobs count:', initialJobs.length);

  // 2. Create a new job
  const newJob = {
    title: 'Test Engineer',
    company: 'TestCo',
    location: 'Test City',
    salary_range: '$80k-$100k',
    employment_type: 'Remote',
    tech_tags: 'Testing,Node.js',
    description: 'Automated testing role',
  };
  const createRes = await fetch(`${base}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newJob),
  });
  const created = await createRes.json();
  console.log('Created job id:', created.id);

  // 3. Retrieve the created job
  const getRes = await fetch(`${base}/jobs/${created.id}`);
  const fetchedJob = await getRes.json();
  console.log('Fetched job title:', fetchedJob.title);

  // 4. Update the job
  const updateRes = await fetch(`${base}/jobs/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Updated Engineer' }),
  });
  const updateInfo = await updateRes.json();
  console.log('Update result:', updateInfo);

  // 5. Submit a candidate application
  const appRes = await fetch(`${base}/jobs/${created.id}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      applicant_name: 'Alice',
      email: 'alice@example.com',
      portfolio_url: 'https://portfolio.example.com/alice',
      resume_url: 'https://resume.example.com/alice.pdf',
    }),
  });
  const appInfo = await appRes.json();
  console.log('Application created id:', appInfo.id);

  // 6. Get applications for the job
  const appsRes = await fetch(`${base}/jobs/${created.id}/applications`);
  const apps = await appsRes.json();
  console.log('Applications count for job:', apps.length);

  // 7. Delete the job
  const delRes = await fetch(`${base}/jobs/${created.id}`, { method: 'DELETE' });
  const delInfo = await delRes.json();
  console.log('Delete result:', delInfo);

  // 8. Verify persistence after server restart
  server.kill('SIGTERM');
  await wait(1500);
  const server2 = spawn('node', ['server.js'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] });
  server2.stdout.on('data', (d) => console.log('[server2]', d.toString().trim()));
  server2.stderr.on('data', (d) => console.error('[server2]', d.toString().trim()));
  await waitForServer(server2);
  const afterRestartRes = await fetch(`${base}/jobs`);
  const afterJobs = await afterRestartRes.json();
  console.log('Jobs after restart (should include seeds, not the deleted test job):', afterJobs.length);

  // Clean up
  server2.kill('SIGTERM');
  console.log('--- Integration tests completed ---');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
