import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';

export default function AdminReset() {
  const [token] = useState(() => window.location.hash.slice(1));
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);

  function submit(e) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.target)), token };
    api.post(token ? '/admin/reset-password' : '/admin/forgot-password', body)
      .then(({ data }) => {
        setMessage(data.message);
        setIsSuccess(true);
      })
      .catch((error) => {
        setMessage(error.response?.data?.message || 'An error occurred. Please try again.');
        setIsSuccess(false);
      });
  }

  return (
    <main style={{ maxWidth: '32rem' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '1.45rem', whiteSpace: 'nowrap' }}>
          🔑 {token ? 'Set New Admin Password' : 'Reset Admin Password'}
        </h1>

        {message && (
          <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status">
            {message}
          </div>
        )}

        <form onSubmit={submit}>
          {token ? (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>New Password</label>
                <input name="password" type="password" placeholder="••••••••" required />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Confirm New Password</label>
                <input name="confirmPassword" type="password" placeholder="••••••••" required />
              </div>
            </>
          ) : (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Admin Email Address</label>
              <input name="email" type="email" placeholder="admin@example.com" required />
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
            {token ? 'Set New Password' : 'Send Reset Link'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/admin" style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>
            ← Back to Admin Login
          </Link>
        </div>
      </div>
    </main>
  );
}
