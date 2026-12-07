// Home page
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import JobCard from '../components/JobCard';
import './Home.css';

function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL || ''}/api/jobs`);
      const data = await resp.json();
      setJobs(data);
    } catch (e) {
      console.error('Failed to fetch jobs', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const featured = jobs.slice(0, 3);

  // Statistics calculations based on real data
  const totalJobs = jobs.length;
  const remoteJobs = jobs.filter(j => j.employment_type === 'Remote').length;
  const hybridJobs = jobs.filter(j => j.employment_type === 'Hybrid').length;

  return (
    <section className="home">
      {/* Hero */}
      <div className="hero">
        <h1>Tech Job Board</h1>
        <p>Connect talent with opportunity – browse jobs or post a vacancy.</p>
        <div className="hero-buttons">
          <Link to="/jobs" className="btn primary">Browse Jobs</Link>
          <Link to="/post" className="btn secondary">Post a Job</Link>
        </div>
      </div>

      {/* Features */}
      <div className="features">
        <h2>Why Choose Our Portal?</h2>
        <div className="feature-cards">
          <div className="feature-card">
            <div className="icon">🗂️</div>
            <h3>Wide Range of Jobs</h3>
            <p>Various tech positions across locations.</p>
          </div>
          <div className="feature-card">
            <div className="icon">📄</div>
            <h3>Simple Application</h3>
            <p>One‑click apply with resume and portfolio links.</p>
          </div>
          <div className="feature-card">
            <div className="icon">⚡</div>
            <h3>Fast Posting</h3>
            <p>Employers post instantly and reach candidates.</p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats">
        <h2>Platform Stats</h2>
        <div className="stat-cards">
          <div className="stat-card"><strong>{totalJobs}</strong><span>Total Jobs</span></div>
          <div className="stat-card"><strong>{remoteJobs}</strong><span>Remote</span></div>
          <div className="stat-card"><strong>{hybridJobs}</strong><span>Hybrid</span></div>
        </div>
      </div>

      {/* Featured Jobs */}
      <div className="featured-jobs">
        <h2>Featured Jobs</h2>
        {loading ? (
          <p>Loading featured jobs…</p>
        ) : featured.length ? (
          <div className="jobs-grid">
            {featured.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p>No jobs available at the moment.</p>
        )}
      </div>
    </section>
  );
}

export default Home;
