// JobBoard page
import React, { useEffect, useState } from 'react';
import JobCard from '../components/JobCard';
import JobFilters from '../components/JobFilters';
import './JobBoard.css';

function JobBoard() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ employment_type: '', tech_tags: '' });
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL || ''}/api/jobs`);
    const data = await resp.json();
    setJobs(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const typeMatch = filters.employment_type ? job.employment_type === filters.employment_type : true;
    const tagsMatch = filters.tech_tags
      ? job.tech_tags.toLowerCase().includes(filters.tech_tags.toLowerCase())
      : true;
    return typeMatch && tagsMatch;
  });

  return (
    <section className="job-board">
      <h2>Job Listings</h2>
      <JobFilters filters={filters} setFilters={setFilters} />
      {loading ? (
        <p>Loading jobs…</p>
      ) : filteredJobs.length ? (
        filteredJobs.map((job) => <JobCard key={job.id} job={job} />)
      ) : (
        <p>No jobs match the selected filters.</p>
      )}
    </section>
  );
}

export default JobBoard;
