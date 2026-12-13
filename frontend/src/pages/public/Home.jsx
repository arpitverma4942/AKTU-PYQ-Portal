import { Link, useNavigate } from 'react-router-dom';
import useList from '../../hooks/useList.js';
import Papers from '../../components/Papers.jsx';

export default function Home() {
  const navigate = useNavigate();
  const courses = useList('/courses');
  const popular = useList('/pyq/popular-subjects');
  const notice = useList('/announcement');

  const search = (e) => {
    e.preventDefault();
    const queryVal = e.target.q.value.trim();
    if (!queryVal || queryVal.length < 2) return;
    navigate(`/search?q=${encodeURIComponent(queryVal)}`);
  };

  return (
    <>
      <div className="hero">
        <h1>AKTU Previous Year Question Papers, All in One Place</h1>
        <p>Search, read, and download previous year papers for free without login.</p>
        <form onSubmit={search} role="search">
          <input
            name="q"
            type="search"
            placeholder="Subject name or code (e.g. KCS301, Engineering Maths)"
            aria-label="Subject name or code"
            required
            minLength={2}
            maxLength={60}
          />
          <button type="submit">🔍 Search</button>
        </form>
      </div>

      <main>
        {notice.value && <div className="alert alert-success" role="status">📢 {notice.value}</div>}

        <h2>🎓 Browse Courses</h2>
        <div className="grid grid-cards">
          {courses.map((c) => (
            <Link className="card" key={c._id} to={`/search?courseId=${c._id}`}>
              <h3>{c.name}</h3>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Code: {c.code}</span>
            </Link>
          ))}
        </div>

        <h2>🔥 Popular Subjects</h2>
        <div className="grid grid-cards">
          {popular.map((s) => (
            <Link className="card" key={s._id} to={`/search?q=${encodeURIComponent(s.code)}`}>
              <h3>{s.name}</h3>
              <span className="badge badge-year">{s.code}</span>
            </Link>
          ))}
        </div>

        <h2>⚡ Latest Uploaded Papers</h2>
        <Papers query="sort=new" />
      </main>
    </>
  );
}
