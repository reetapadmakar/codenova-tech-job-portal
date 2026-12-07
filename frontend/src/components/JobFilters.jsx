// JobFilters component
import React from 'react';
import './JobFilters.css';

function JobFilters({ filters, setFilters }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="job-filters">
      <select name="employment_type" value={filters.employment_type} onChange={handleChange}>
        <option value="">All Types</option>
        <option value="Remote">Remote</option>
        <option value="Hybrid">Hybrid</option>
        <option value="On-site">On-site</option>
      </select>
      <input
        type="text"
        name="tech_tags"
        placeholder="Tech tags (comma‑separated)"
        value={filters.tech_tags}
        onChange={handleChange}
      />
    </div>
  );
}

export default JobFilters;
