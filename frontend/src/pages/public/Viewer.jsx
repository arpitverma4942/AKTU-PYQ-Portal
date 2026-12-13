import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api.js';

export default function Viewer() {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/pyq/${id}`)
      .then((r) => setPaper(r.data))
      .catch(() => setError('This question paper is not available or has been removed.'));
  }, [id]);

  if (error) {
    return (
      <main>
        <div className="alert alert-error" role="alert">{error}</div>
        <Link to="/search" className="btn btn-secondary">← Back to Search</Link>
      </main>
    );
  }

  if (!paper) {
    return (
      <main>
        <div className="loading-spinner">📄 Loading Question Paper Viewer...</div>
      </main>
    );
  }

  const file = `/api/pyq/${id}`;

  return (
    <main>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/search" className="btn btn-secondary" style={{ marginBottom: '1rem' }}>
          ← Back to Search
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="paper-badge-group" style={{ marginBottom: '0.5rem' }}>
              <span className="badge badge-year">🗓️ {paper.examYearId?.year}</span>
              <span className="badge badge-type">{paper.examType?.replace('_', ' ').toUpperCase()}</span>
            </div>
            <h1 style={{ margin: '0.25rem 0 0.5rem 0' }}>{paper.title}</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.95rem' }}>
              📚 <strong>Subject:</strong> {paper.subjectId?.name} ({paper.subjectId?.code}) | 💾 <strong>Size:</strong> {(paper.fileSize / 1024).toFixed(0)} KB
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a href={`${file}/download`} className="btn btn-primary">
              ⬇️ Download PDF
            </a>
            <a href={`${file}/view`} target="_blank" rel="noreferrer" className="btn btn-secondary">
              ↗️ Open Full Screen
            </a>
          </div>
        </div>
      </div>

      <div className="viewer-frame">
        <iframe src={`${file}/view`} title={paper.title} />
      </div>
    </main>
  );
}
