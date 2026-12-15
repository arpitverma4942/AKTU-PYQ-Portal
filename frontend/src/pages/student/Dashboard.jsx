import { useState } from 'react';
import api from '../../services/api.js';
import useList from '../../hooks/useList.js';
import Select from '../../components/Select.jsx';

export default function Dashboard({ student, onLogout }) {
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);
  const [v, setV] = useState({ courseId: student.courseId, branchId: student.branchId, semesterId: student.semesterId });

  const courses = useList('/courses');
  const branches = useList(v.courseId && `/branches?courseId=${v.courseId}`);
  const semesters = useList(v.branchId && `/semesters?courseId=${v.courseId}&branchIds=${v.branchId}`);
  const favorites = useList('/student/favorites', version);
  const recent = useList('/student/recent', version);
  const history = useList('/student/download-history', version);

  async function run(action) {
    try {
      const { data } = await action();
      setMessage(data.message || 'Operation completed successfully.');
      setIsSuccess(true);
      setVersion((n) => n + 1);
    } catch (error) {
      setMessage(error.response?.data?.message || 'An error occurred.');
      setIsSuccess(false);
    }
  }

  const submit = (send, extra) => (e) => {
    e.preventDefault();
    const form = e.target;
    run(() => send({ ...Object.fromEntries(new FormData(form)), ...extra }));
  };

  const renderPaperCard = (p, extraAction = null) => {
    if (!p) return null;
    return (
      <article key={p._id} className="paper-card" style={{ marginBottom: '1rem' }}>
        <div className="paper-header">
          <div className="paper-badge-group">
            <span className="badge badge-year">🗓️ {p.examYearId?.year || 'N/A'}</span>
            <span className="badge badge-type">{p.examType ? p.examType.replace('_', ' ').toUpperCase() : 'PAPER'}</span>
          </div>
          {extraAction}
        </div>
        <h3 className="paper-title" style={{ fontSize: '1.05rem', margin: '0.25rem 0' }}>{p.title}</h3>
        <div className="paper-meta" style={{ fontSize: '0.85rem' }}>
          {p.subjectId?.name && <span>📚 <strong>Subject:</strong> {p.subjectId.name} ({p.subjectId.code})</span>}
          {p.fileSize && <span>💾 <strong>Size:</strong> {(p.fileSize / 1024).toFixed(0)} KB</span>}
          {p.createdAt && <span>🕒 <strong>Date:</strong> {new Date(p.createdAt).toLocaleDateString('en-IN')}</span>}
        </div>
        <div className="paper-actions" style={{ marginTop: '0.5rem' }}>
          <a href={`/paper/${p._id}`} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
            👁️ View PDF
          </a>
          <a href={`/api/pyq/${p._id}/download`} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
            ⬇️ Download PDF
          </a>
        </div>
      </article>
    );
  };

  return (
    <main>
      {/* Top Welcome Banner */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0' }}>🎓 Welcome, {student.name}</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            📧 {student.email} {student.collegeName ? `| 🏛️ ${student.collegeName}` : ''}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => api.post('/student/logout').finally(onLogout)}>
          Sign Out 🚪
        </button>
      </div>

      {message && (
        <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status">
          {message}
        </div>
      )}

      {/* FULL WIDTH CARD 1: EDIT PROFILE DETAILS (HORIZONTAL INPUTS) */}
      <form className="card" onSubmit={submit((body) => api.put('/student/profile', body), v)} style={{ marginBottom: '2rem' }}>
        <h2>👤 Edit Profile Details</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>FULL NAME</label>
            <input name="name" defaultValue={student.name} onInput={(e) => { e.target.value = e.target.value.replace(/[^A-Za-z ]/g, ''); }} required />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>MOBILE NUMBER</label>
            <input name="mobile" defaultValue={student.mobile} maxLength={10} onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }} placeholder="10 digit mobile number" />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>COLLEGE NAME</label>
            <input name="collegeName" defaultValue={student.collegeName} placeholder="e.g. IET Lucknow" />
          </div>
        </div>

        <div className="filters-card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
          <span className="select-title" style={{ display: 'block', marginBottom: '0.5rem' }}>Academic Details</span>
          <div className="grid grid-5">
            <Select label="Course" items={courses} value={v.courseId} onChange={(courseId) => setV({ courseId })} placeholder="Select Course" />
            <Select label="Branch" items={branches} value={v.branchId} onChange={(branchId) => setV({ courseId: v.courseId, branchId })} placeholder="Select Branch" disabledText={!v.courseId ? "Select Course first" : "No branches"} />
            <Select label="Semester" items={semesters} text={(s) => `Semester ${s.number}`} value={v.semesterId} onChange={(semesterId) => setV({ ...v, semesterId })} placeholder="Select Semester" disabledText={!v.branchId ? "Select Branch first" : "No semesters"} />
          </div>
        </div>

        <button className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
          Save Profile Changes
        </button>
      </form>

      {/* FULL WIDTH CARD 2: CHANGE ACCOUNT PASSWORD (BELOW CARD 1, HORIZONTAL INPUTS) */}
      <form className="card" onSubmit={submit((body) => api.post('/student/change-password', body))} style={{ marginBottom: '2.5rem' }}>
        <h2>🔑 Change Account Password</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>CURRENT PASSWORD</label>
            <input name="currentPassword" type="password" placeholder="••••••••" required />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>NEW PASSWORD</label>
            <input name="password" type="password" placeholder="••••••••" minLength={8} required />
            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', display: 'block' }}>
              8+ chars (include A-Z, a-z, 0-9 & symbol)
            </span>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>CONFIRM NEW PASSWORD</label>
            <input name="confirmPassword" type="password" placeholder="••••••••" minLength={8} required />
          </div>
        </div>

        <button className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
          Update Password
        </button>
      </form>

      {/* ⭐ FAVORITE PAPERS CARDS */}
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>⭐ Favorite Saved Papers</h2>
      <div style={{ marginBottom: '2.5rem' }}>
        {!favorites.length ? (
          <div className="empty-state">
            💡 No favorite papers saved yet. Search papers and click <strong>⭐ Favorite</strong> to save them here.
          </div>
        ) : (
          <div className="grid grid-cards">
            {favorites.map((p) =>
              renderPaperCard(
                p,
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                  onClick={() => run(() => api.delete(`/student/favorites/${p._id}`))}
                >
                  Remove ✖
                </button>
              )
            )}
          </div>
        )}
      </div>

      {/* 👁️ RECENTLY VIEWED PAPERS CARDS */}
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>👁️ Recently Viewed Papers</h2>
      <div style={{ marginBottom: '2.5rem' }}>
        {!recent.length ? (
          <div className="empty-state">
            💡 No recently viewed papers recorded.
          </div>
        ) : (
          <div className="grid grid-cards">
            {recent.map((p) => renderPaperCard(p))}
          </div>
        )}
      </div>

      {/* ⬇️ DOWNLOAD HISTORY CARDS */}
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>⬇️ Download History</h2>
      <div>
        {!history.length ? (
          <div className="empty-state">
            💡 No download history recorded yet.
          </div>
        ) : (
          <div className="grid grid-cards">
            {history.map((h) =>
              h.paperId ? (
                renderPaperCard(h.paperId)
              ) : (
                <div key={h._id} className="card" style={{ marginBottom: 0 }}>
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>📄 {h.paperInfo?.title || 'Question Paper'}</h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Downloaded on {new Date(h.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}
