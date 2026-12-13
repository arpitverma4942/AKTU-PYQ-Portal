import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import Filters from '../../components/Filters.jsx';

import AdminTools from './AdminTools.jsx';
import Manage from './Manage.jsx';
import ManagePapers from './ManagePapers.jsx';

export default function Admin() {
  const [admin, setAdmin] = useState(null);
  const [v, setV] = useState({});
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api.get('/admin/profile').then((r) => setAdmin(r.data)).catch(() => {});
  }, []);

  async function run(action) {
    try {
      await action();
      setMessage('Operation successful! ✅');
      setIsSuccess(true);
      setVersion((n) => n + 1);
    } catch (e) {
      setMessage(e.response?.data?.message || 'An error occurred. Please try again.');
      setIsSuccess(false);
    }
  }

  const submit = (send) => (e) => {
    e.preventDefault();
    const form = e.target;
    run(async () => { await send(new FormData(form)); form.reset(); });
  };

  const getInputProps = (name) => {
    if (name === 'year') return { type: 'number', min: 2000, max: 2100, placeholder: 'YEAR (e.g. 2023)' };
    if (name === 'number') return { type: 'number', min: 1, max: 12, placeholder: 'SEMESTER NUMBER (1-12)' };
    return { type: 'text', minLength: 1, maxLength: 100, placeholder: name.toUpperCase() };
  };

  const add = (title, url, fields, extra = {}, ready = true) => (
    <form className="card" onSubmit={submit((f) => api.post(url, { ...Object.fromEntries(f), ...extra }))}>
      <h3>➕ Add {title}</h3>
      <div className="grid">
        {fields.map((name) => (
          <input key={name} name={name} {...getInputProps(name)} required />
        ))}
      </div>
      <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} disabled={!ready}>
        Add {title}
      </button>
    </form>
  );

  if (!admin) {
    return (
      <main style={{ maxWidth: '28rem' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>🔐 Admin Login</h1>
          {message && (
            <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status">
              {message}
            </div>
          )}
          <form onSubmit={async (e) => {
            e.preventDefault();
            const form = e.target;
            try {
              await api.post('/admin/login', Object.fromEntries(new FormData(form)));
              const profileRes = await api.get('/admin/profile');
              setAdmin(profileRes.data);
              setMessage('');
              setIsSuccess(true);
            } catch (err) {
              setMessage(err.response?.data?.message || 'Invalid email address or password.');
              setIsSuccess(false);
            }
          }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
              <input name="email" type="email" placeholder="admin@example.com" required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Password</label>
              <input name="password" type="password" placeholder="••••••••" required />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Sign In
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <a href="/admin-reset" style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>Forgot password?</a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Top Header Card */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0' }}>⚙️ Admin Dashboard</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            👤 <strong>Logged in as:</strong> {admin.name} <span className="badge badge-year" style={{ marginLeft: '0.5rem' }}>{admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}</span>
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={async () => {
            try {
              const { data } = await api.post('/admin/logout');
              setAdmin(null);
              setMessage(data.message || 'Logged out successfully.');
              setIsSuccess(true);
            } catch {
              setAdmin(null);
              setMessage('Logged out successfully.');
              setIsSuccess(true);
            }
          }}
        >
          Logout 🚪
        </button>
      </div>

      {message && (
        <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status">
          {message}
        </div>
      )}

      <AdminTools admin={admin} run={run} version={version} />

      <Filters value={v} onChange={setV} version={version} title="🎯 Master Data Filters" />

      <h2>➕ Add Master Data</h2>
      <div className="grid grid-cards">
        {add('Course', '/courses', ['name', 'code'])}
        {add('Exam Year', '/exam-years', ['year'])}
        {add('Branch (Select Course First)', '/branches', ['name', 'code'], { courseId: v.courseId }, Boolean(v.courseId))}
        {add('Semester (Select Branch First)', '/semesters', ['number'], { courseId: v.courseId, branchIds: [v.branchId] }, Boolean(v.branchId))}
        {add('Subject (Select Semester First)', '/subjects', ['name', 'code'], { courseId: v.courseId, semesterId: v.semesterId, branchIds: [v.branchId] }, Boolean(v.semesterId))}
      </div>

      <h2>📤 Paper Upload</h2>
      <form className="card" onSubmit={submit((f) => { f.set('subjectId', v.subjectId); f.set('examYearId', v.examYearId); return api.post('/pyq', f); })}>
        <h3>Upload Question Paper</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>* Select Subject and Exam Year from the filters above before uploading.</p>
        <div className="grid">
          <input name="title" placeholder="Paper Title (e.g. End Sem Exam 2023-24)" minLength={3} maxLength={150} required />
          <select name="examType" required>
            <option value="regular">Regular</option>
            <option value="carry_over">Carry Over</option>
            <option value="special">Special</option>
            <option value="other">Other</option>
          </select>
          <input name="pdf" type="file" accept="application/pdf" required />
        </div>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={!v.subjectId || !v.examYearId}>
          Upload Paper 📤
        </button>
      </form>

      <h2>📋 Manage Papers</h2>
      <ManagePapers run={run} version={version} subjectId={v.subjectId} />

      <h2>🛠️ Manage Master Records</h2>
      <Manage run={run} version={version} />
    </main>
  );
}
