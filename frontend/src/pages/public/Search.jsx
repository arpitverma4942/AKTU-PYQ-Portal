import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { useState } from 'react';
import Filters from '../../components/Filters.jsx';
import Papers from '../../components/Papers.jsx';

export default function Search() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [v, setV] = useState({ courseId: params.get('courseId') || '' });
  const [q, setQ] = useState(params.get('q') || '');
  const [examType, setExamType] = useState('');
  const [sort, setSort] = useState('year');
  const [message, setMessage] = useState('');

  const favorite = (id) => api.post(`/student/favorites/${id}`)
    .then(({ data }) => setMessage(data.message))
    .catch((e) => {
      if (e.response?.status === 401) {
        navigate('/account');
      } else {
        setMessage(e.response?.data?.message || 'An error occurred. Please try again.');
      }
    });

  const query = new URLSearchParams({ q: q.trim(), examType, sort, subjectId: v.subjectId || '', examYearId: v.examYearId || '' }).toString();

  return (
    <main>
      <h1>🔎 Search Previous Year Papers</h1>

      <div style={{ marginBottom: '1.5rem' }}>
        <div className="filters-card">
          <div className="grid grid-cards" style={{ marginBottom: '1rem' }}>
            <div className="select-group" style={{ gridColumn: 'span 2' }}>
              <label className="select-label">
                <span className="select-title">Subject Search</span>
                <input
                  type="search"
                  value={q}
                  maxLength={60}
                  onChange={(e) => { setQ(e.target.value); setV({}); }}
                  placeholder="Subject name or code (e.g. KCS301, Data Structures)"
                  aria-label="Subject name or code"
                />
              </label>
            </div>
            <div className="select-group">
              <label className="select-label">
                <span className="select-title">Exam Type</span>
                <select value={examType} onChange={(e) => setExamType(e.target.value)} aria-label="Exam type">
                  <option value="">All Exam Types</option>
                  <option value="regular">Regular</option>
                  <option value="carry_over">Carry Over</option>
                  <option value="special">Special</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
            <div className="select-group">
              <label className="select-label">
                <span className="select-title">Sort By</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                  <option value="year">Latest Exam Year</option>
                  <option value="new">Latest Upload</option>
                </select>
              </label>
            </div>
          </div>

          <Filters value={v} onChange={setV} />
        </div>
      </div>

      {message && <div className="alert alert-success" role="status">{message}</div>}

      {v.subjectId || q.trim() ? (
        <Papers query={query} onFavorite={favorite} />
      ) : (
        <div className="empty-state">
          💡 Select <strong>Course / Branch / Subject</strong> above or type subject name/code in the search box to view papers.
        </div>
      )}
    </main>
  );
}
