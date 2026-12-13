import { useEffect, useState } from 'react';
import api from '../services/api.js';

export default function Papers({ query, version, onDelete, onFavorite }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [query]);

  useEffect(() => {
    let current = true;
    setData(null);
    setError('');
    api.get(`/pyq?${query}&page=${page}`)
      .then((r) => current && setData(r.data))
      .catch(() => current && setError('Failed to load question papers. Please try again.'));
    return () => { current = false; };
  }, [query, page, version]);

  if (error) return <div className="alert alert-error" role="alert">{error}</div>;
  if (!data) return <div className="loading-spinner">📄 Loading question papers...</div>;
  if (!data.items.length) return <div className="empty-state">📑 No Previous Year Question Papers found for this criteria.</div>;

  return (
    <div className="papers-list">
      {data.items.map((p) => (
        <article key={p._id} className="paper-card">
          <div className="paper-header">
            <div className="paper-badge-group">
              <span className="badge badge-year">🗓️ {p.examYearId?.year}</span>
              <span className="badge badge-type">{p.examType.replace('_', ' ').toUpperCase()}</span>
            </div>
            {onFavorite && (
              <button
                type="button"
                className="btn-icon-fav"
                title="Add to Favorites"
                onClick={() => onFavorite(p._id)}
              >
                ⭐ Favorite
              </button>
            )}
          </div>
          <h3 className="paper-title">{p.title}</h3>
          <div className="paper-meta">
            <span>📚 <strong>Subject:</strong> {p.subjectId?.name} ({p.subjectId?.code})</span>
            <span>💾 <strong>Size:</strong> {(p.fileSize / 1024).toFixed(0)} KB</span>
            <span>🕒 <strong>Uploaded:</strong> {new Date(p.createdAt).toLocaleDateString('en-IN')}</span>
          </div>
          <div className="paper-actions">
            <a href={`/paper/${p._id}`} className="btn btn-primary">
              👁️ View PDF
            </a>
            <a href={`/api/pyq/${p._id}/download`} className="btn btn-secondary">
              ⬇️ Download PDF
            </a>
            {onDelete && (
              <button type="button" className="btn btn-danger" onClick={() => onDelete(p._id)}>
                🗑️ Delete
              </button>
            )}
          </div>
        </article>
      ))}

      {data.pages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="btn btn-secondary"
          >
            ← Previous
          </button>
          <span className="pagination-info">Page <strong>{page}</strong> of <strong>{data.pages}</strong></span>
          <button
            disabled={page === data.pages}
            onClick={() => setPage(page + 1)}
            className="btn btn-secondary"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
