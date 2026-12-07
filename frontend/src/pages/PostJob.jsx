// PostJob page
import React, { useState } from 'react';
import './PostJob.css';

function PostJob() {
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    salary_range: '',
    employment_type: 'Remote',
    tech_tags: '',
    description: '',
  });
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL || ''}/api/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!resp.ok) throw new Error();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className="post-job">
      <h2>Post a New Job</h2>
      {status === 'success' && <p className="msg success">Job posted!</p>}
      {status === 'error' && <p className="msg error">Failed to post job.</p>}
      <form onSubmit={handleSubmit}>
        <label>Job Title<input name="title" value={form.title} onChange={handleChange} required /></label>
        <label>Company<input name="company" value={form.company} onChange={handleChange} required /></label>
        <label>Location<input name="location" value={form.location} onChange={handleChange} required /></label>
        <label>Salary Range<input name="salary_range" value={form.salary_range} onChange={handleChange} required /></label>
        <label>Employment Type<select name="employment_type" value={form.employment_type} onChange={handleChange}>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select></label>
        <label>Tech Tags<input name="tech_tags" value={form.tech_tags} onChange={handleChange} /></label>
        <label>Description<textarea name="description" value={form.description} onChange={handleChange} required /></label>
        <button type="submit">Create Job</button>
      </form>
    </section>
  );
}

export default PostJob;
