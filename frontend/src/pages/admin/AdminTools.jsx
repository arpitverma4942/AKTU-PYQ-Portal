import { useState } from 'react';
import api from '../../services/api.js';
import useList from '../../hooks/useList.js';

export default function AdminTools({ admin, run, version }) {
  const [show, setShow] = useState(false);
  const isSuper = admin.role === 'superadmin';
  const stats = useList(show && '/admin/stats', version);
  const users = useList(show && isSuper && '/admin/users', version);
  const logs = useList(show && (isSuper || admin.permissions?.includes('logs')) && '/admin/logs', version);
  const messages = useList(show && isSuper && '/admin/messages', version);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const students = useList(show && isSuper && `/admin/students?q=${encodeURIComponent(q)}&page=${page}`, version);

  const send = (request) => (e) => {
    e.preventDefault();
    const form = e.target;
    run(async () => { await request(Object.fromEntries(new FormData(form))); form.reset(); });
  };

  if (!show) {
    return (
      <div style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-secondary" onClick={() => setShow(true)}>
          📊 Show Dashboard Stats, Admins & Activity Logs
        </button>
      </div>
    );
  }

  return (
    <section style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>📊 System Overview & Tools</h2>
        <button className="btn btn-secondary" onClick={() => setShow(false)}>
          Hide Dashboard Tools ✖
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cards" style={{ marginBottom: '1.5rem' }}>
        {Object.entries(stats).map(([name, count]) => (
          <div key={name} className="card" style={{ borderTopColor: 'var(--primary)', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              {name}
            </span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>
              {count}
            </div>
          </div>
        ))}
      </div>

      {/* Profile & Password */}
      <div className="grid grid-cards" style={{ marginBottom: '1.5rem' }}>
        <form className="card" onSubmit={send((body) => api.put('/admin/profile', body))}>
          <h3>👤 Edit Profile</h3>
          <input name="name" placeholder="New Name" required />
          <button className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Save Name</button>
        </form>

        <form className="card" onSubmit={send((body) => api.post('/admin/change-password', body))}>
          <h3>🔑 Change Password</h3>
          <input name="currentPassword" type="password" placeholder="Current Password" required />
          <input name="password" type="password" placeholder="New Password" required />
          <button className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Update Password</button>
        </form>
      </div>

      {/* Superadmin Tools */}
      {isSuper && (
        <>
          <form className="card" onSubmit={send((body) => api.post('/admin/invite', body))} style={{ marginBottom: '1.5rem' }}>
            <h3>✉️ Invite New Admin</h3>
            <div className="grid">
              <input name="name" placeholder="Admin Name" required />
              <input name="email" type="email" placeholder="Admin Email" required />
            </div>
            <button className="btn btn-primary" style={{ marginTop: '0.75rem' }}>Send Invitation</button>
          </form>

          <h3>👥 Manage Admins & Permissions</h3>
          <div className="grid grid-cards" style={{ marginBottom: '1.5rem' }}>
            {users.filter((u) => u.role !== 'superadmin').map((u) => (
              <article key={u._id} className="card">
                <h4 style={{ margin: '0 0 0.5rem 0' }}>{u.name}</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 0.75rem 0' }}>{u.email}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {['master', 'upload', 'delete', 'logs'].map((p) => (
                    <label key={p} style={{ fontSize: '0.8rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={u.permissions.includes(p)}
                        onChange={() => run(() => api.patch(`/admin/users/${u._id}/permissions`, {
                          permissions: u.permissions.includes(p) ? u.permissions.filter((x) => x !== p) : [...u.permissions, p],
                        }))}
                      /> {p}
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  className={`btn ${u.isActive ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => run(() => api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive }))}
                >
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </article>
            ))}
          </div>

          {/* Contact Messages */}
          <h3>📬 Received Contact Messages</h3>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            {!messages.length && <p style={{ color: 'var(--text-muted)' }}>No messages received yet.</p>}
            {Array.from(messages).map((m) => (
              <div key={m._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>{m.name}</strong> ({m.email}):
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)' }}>{m.message}</p>
              </div>
            ))}
          </div>

          {/* Announcement */}
          <form className="card" onSubmit={send((body) => api.put('/admin/announcement', body))} style={{ marginBottom: '1.5rem' }}>
            <h3>📢 Home Page Announcement Banner</h3>
            <input name="value" maxLength="200" placeholder="Type announcement message (Leave empty to clear)" />
            <button className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Save Announcement</button>
          </form>

          {/* Students List */}
          <h3>👨‍🎓 Registered Students</h3>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <input
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search student by name or email"
              style={{ marginBottom: '1rem' }}
            />
            {(students.items || []).map((s) => (
              <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <strong>{s.name}</strong> ({s.email}) - <span className="badge badge-year">{s.isEmailVerified ? 'Verified' : 'Not Verified'}</span>
                </div>
                <button
                  className={`btn ${s.isActive ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
                  onClick={() => run(() => api.patch(`/admin/students/${s._id}/status`, { isActive: !s.isActive }))}
                >
                  {s.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            ))}
            <div className="pagination" style={{ marginTop: '1rem' }}>
              <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {students.pages || 1}</span>
              <button className="btn btn-secondary" disabled={page >= (students.pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </div>
        </>
      )}

      {/* Logs */}
      <h3>📜 System Activity Logs</h3>
      <div className="card" style={{ maxHeight: '300px', overflowY: 'auto' }}>
        {Array.from(logs).map((l) => (
          <div key={l._id} style={{ fontSize: '0.875rem', padding: '0.35rem 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>[{new Date(l.createdAt).toLocaleString('en-IN')}]</span>{' '}
            <strong>{l.adminId?.name || 'Unknown Admin'}:</strong> {l.action}
          </div>
        ))}
      </div>
    </section>
  );
}
