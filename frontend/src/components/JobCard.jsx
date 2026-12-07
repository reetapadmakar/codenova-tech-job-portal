// JobCard component
import React, { useState } from 'react';
import './JobCard.css';
import ApplicationModal from './ApplicationModal';

function JobCard({ job }) {
  const [showModal, setShowModal] = useState(false);

  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);

  return (
    <div className="job-card">
      <h3 className="job-card__title">{job.title}</h3>
      <p className="job-card__company"><strong>Company:</strong> {job.company}</p>
      <p className="job-card__location"><strong>Location:</strong> {job.location}</p>
      <p className="job-card__salary"><strong>Salary:</strong> {job.salary_range}</p>
      <p className="job-card__type"><strong>Type:</strong> {job.employment_type}</p>
      <p className="job-card__tags"><strong>Tech:</strong> {job.tech_tags}</p>
      <p className="job-card__desc">{job.description}</p>
      <button className="job-card__apply" onClick={openModal}>Apply</button>
      {showModal && <ApplicationModal jobId={job.id} onClose={closeModal} />}
    </div>
  );
}

export default JobCard;
