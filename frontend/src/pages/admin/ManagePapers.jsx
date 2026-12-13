import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import useList from '../../hooks/useList.js';

export default function ManagePapers({ run, version, subjectId }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [q, subjectId]);

  const data = useList(`/pyq/admin/all?subjectId=${subjectId || ''}&q=${encodeURIComponent(q)}&page=${page}`, version);
  const subjects = useList('/admin/subjects', version);
  const years = useList('/admin/exam-years', version);

  function save(e, id) {
    e.preventDefault();
    const form = new FormData(e.target);
    const body = Object.fromEntries(form);
    delete body.pdf;
    body.isActive = form.has('isActive');
    const file = form.get('pdf');
    run(async () => {
      await api.put(`/pyq/${id}`, body);
      if (file?.size) {
        const upload = new FormData();
        upload.set('pdf', file);
        await api.put(`/pyq/${id}/file`, upload);
      }
    });
  }

  if (!subjects.length || !years.length) {
    return (
      <div className="alert alert-error">
        ⚠️ Please add Subject and Exam Year in Master Data before managing papers.
      </div>
    );
  }

  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ margin: 0 }}>📋 Existing Question Papers List</h3>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search paper title..."
          style={{ width: '220px', margin: 0 }}
        />
      </div>

      {!data.items?.length && <p style={{ color: 'var(--text-muted)' }}>No papers found matching the filter.</p>}

      <div className="grid grid-cards">
        {(data.items || []).map((p) => (
          <form key={`${p._id}-${p.updatedAt}`} className="card" onSubmit={(e) => save(e, p._id)} style={{ margin: 0 }}>
            <div style={{ marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>TITLE</label>
              <input name="title" aria-label="Title" defaultValue={p.title} required style={{ margin: '0.2rem 0' }} />
            </div>

            <div style={{ marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>SUBJECT</label>
              <select name="subjectId" defaultValue={p.subjectId} style={{ margin: '0.2rem 0' }}>
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>YEAR</label>
                <select name="examYearId" defaultValue={p.examYearId} style={{ margin: '0.2rem 0' }}>
                  {years.map((y) => <option key={y._id} value={y._id}>{y.year}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>EXAM TYPE</label>
                <select name="examType" defaultValue={p.examType} style={{ margin: '0.2rem 0' }}>
                  <option value="regular">Regular</option>
                  <option value="carry_over">Carry Over</option>
                  <option value="special">Special</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0', cursor: 'pointer', fontSize: '0.85rem' }}>
              <input type="checkbox" name="isActive" defaultChecked={p.isActive} /> Active Paper
            </label>

            <div style={{ margin: '0.5rem 0' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>REPLACE PDF (OPTIONAL)</label>
              <input type="file" name="pdf" accept="application/pdf" style={{ fontSize: '0.8rem', padding: '0.3rem' }} />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button className="btn btn-primary" style={{ flex: 1, padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                Save Changes
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                onClick={() => window.confirm('Are you sure you want to delete this paper?') && run(() => api.delete(`/pyq/${p._id}`))}
              >
                Delete
              </button>
            </div>
          </form>
        ))}
      </div>

      {data.pages > 1 && (
        <div className="pagination" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button type="button" className="btn btn-secondary" disabled={page >= (data.pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </section>
  );
}
