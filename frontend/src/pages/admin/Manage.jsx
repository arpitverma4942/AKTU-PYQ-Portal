import { useState } from 'react';
import api from '../../services/api.js';
import useList from '../../hooks/useList.js';

const TYPES = ['courses', 'exam-years', 'branches', 'semesters', 'subjects'];

export default function Manage({ run, version }) {
  const [type, setType] = useState('courses');
  const items = useList(`/admin/${type}`, version);
  const branches = useList('/admin/branches', version);

  function save(e, item) {
    e.preventDefault();
    const form = new FormData(e.target);
    const body = Object.fromEntries(form);
    body.isActive = form.has('isActive');
    if (item.branchIds) body.branchIds = form.getAll('branchIds');
    run(() => api.put(`/${type}/${item._id}`, body));
  }

  return (
    <section className="card" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ margin: 0 }}>🛠️ Manage Existing Master Records</h3>
        <div style={{ minWidth: '180px' }}>
          <select aria-label="Data type" value={type} onChange={(e) => setType(e.target.value)} style={{ margin: 0 }}>
            {TYPES.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
          </select>
        </div>
      </div>

      {!items.length && <p style={{ color: 'var(--text-muted)' }}>No records found for {type}.</p>}

      <div className="grid grid-cards">
        {items.map((item) => (
          <form key={`${type}-${item._id}-${item.updatedAt}`} className="card" onSubmit={(e) => save(e, item)} style={{ margin: 0 }}>
            {['name', 'code', 'year', 'number'].filter((k) => item[k] !== undefined).map((k) => (
              <div key={k} style={{ marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{k}</label>
                <input name={k} aria-label={k} defaultValue={item[k]} required style={{ margin: '0.2rem 0' }} />
              </div>
            ))}

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input type="checkbox" name="isActive" defaultChecked={item.isActive} /> Active Record
            </label>

            {item.branchIds && (
              <div style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ASSOCIATED BRANCHES:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                  {branches.filter((b) => b.courseId === item.courseId).map((b) => (
                    <label key={b._id} style={{ fontSize: '0.8rem', cursor: 'pointer' }}>
                      <input type="checkbox" name="branchIds" value={b._id} defaultChecked={item.branchIds.includes(b._id)} /> {b.code}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button className="btn btn-primary" style={{ flex: 1, padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                Save
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                onClick={() => window.confirm('Are you sure you want to delete this record?') && run(() => api.delete(`/${type}/${item._id}`))}
              >
                Delete
              </button>
            </div>
          </form>
        ))}
      </div>
    </section>
  );
}
