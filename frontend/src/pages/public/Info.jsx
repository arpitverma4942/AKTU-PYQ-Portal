import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';

export function About() {
  return (
    <main>
      <h1>ℹ️ About AKTU PYQ Portal</h1>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.7' }}>
          <strong>AKTU PYQ Portal</strong> provides previous year question papers for all B.Tech, MBA, MCA, B.Pharm, and other courses under Dr. A.P.J. Abdul Kalam Technical University (AKTU) in one organized platform.
        </p>

        <div className="alert alert-error" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
          ⚠️ <strong>Disclaimer:</strong> This portal is maintained by the student community. It is not an official website of AKTU (Lucknow).
        </div>
      </div>

      <h2>🚀 Portal Features</h2>
      <div className="grid grid-cards">
        <div className="card">
          <h3>🔍 Instant PYQ Search</h3>
          <p style={{ color: 'var(--text-muted)' }}>Find papers in seconds by searching subject name or subject code (e.g. KCS301).</p>
        </div>
        <div className="card">
          <h3>📑 Smart Filters</h3>
          <p style={{ color: 'var(--text-muted)' }}>Precise dependent filtering by Course, Branch, Semester, and Exam Year.</p>
        </div>
        <div className="card">
          <h3>⚡ Free Fast Download</h3>
          <p style={{ color: 'var(--text-muted)' }}>High quality PDF preview and 1-click direct browser download.</p>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
        <Link to="/search" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem' }}>
          🔍 Start Searching Papers Now
        </Link>
      </div>
    </main>
  );
}

export function Contact() {
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);

  function send(e) {
    e.preventDefault();
    const form = e.target;
    api.post('/contact', Object.fromEntries(new FormData(form)))
      .then(({ data }) => {
        setMessage(data.message);
        setIsSuccess(true);
        form.reset();
      })
      .catch((error) => {
        setMessage(error.response?.data?.message || 'Failed to send message. Please try again.');
        setIsSuccess(false);
      });
  }

  return (
    <main style={{ maxWidth: '40rem' }}>
      <h1>📬 Contact Us</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        If you cannot find a paper or have any queries, please send us a message:
      </p>

      {message && (
        <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status">
          {message}
        </div>
      )}

      <form className="card" onSubmit={send}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Your Name *</label>
          <input name="name" placeholder="Full Name" minLength={2} maxLength={60} pattern="^[A-Za-z][A-Za-z .'-]{1,59}$" title="Name must start with a letter" required />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Email Address *</label>
          <input name="email" type="email" placeholder="name@example.com" required />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Your Message *</label>
          <textarea name="message" placeholder="Write your message here (min 10 chars)..." rows="5" minLength={10} maxLength={2000} required />
        </div>
        <button className="btn btn-primary" style={{ width: '100%' }}>
          📨 Send Message
        </button>
      </form>
    </main>
  );
}
