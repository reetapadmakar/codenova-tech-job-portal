// ApplicationModal component
import React, { useState } from 'react';
import './ApplicationModal.css';

function ApplicationModal({ jobId, onClose }) {
  const [form, setForm] = useState({
    applicant_name: '',
    email: '',
    portfolio_url: '',
    resume_url: '',
  });
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.applicant_name || !form.email) return false;
    if (!emailRegex.test(form.email)) return false;
    const urlRegex = /^(https?:\/\/).+/;
    if (form.portfolio_url && !urlRegex.test(form.portfolio_url)) return false;
    if (form.resume_url && !urlRegex.test(form.resume_url)) return false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setStatus('error');
      return;
    }
    try {
      const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL || ''}/api/jobs/${jobId}/apply`, {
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
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Apply for Job</h2>
        {status === 'success' && <p className="msg success">Submitted!</p>}
        {status === 'error' && <p className="msg error">Check inputs.</p>}
        <form onSubmit={handleSubmit}>
          <label>Name
            <input name="applicant_name" value={form.applicant_name} onChange={handleChange} required />
          </label>
          <label>Email
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>Portfolio URL
            <input name="portfolio_url" value={form.portfolio_url} onChange={handleChange} placeholder="https://..." />
          </label>
          <label>Resume URL
            <input name="resume_url" value={form.resume_url} onChange={handleChange} placeholder="https://..." />
          </label>
          <div className="modal-actions">
            <button type="submit">Submit</button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ApplicationModal;
