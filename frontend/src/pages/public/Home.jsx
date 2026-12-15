import { Link, useNavigate } from 'react-router-dom';
import useList from '../../hooks/useList.js';
import Papers from '../../components/Papers.jsx';

export default function Home() {
  const navigate = useNavigate();
  const courses = useList('/courses');
  const notice = useList('/announcement');

  const search = (e) => {
    e.preventDefault();
    const queryVal = e.target.q.value.trim();
    if (!queryVal || queryVal.length < 2) return;
    navigate(`/search?q=${encodeURIComponent(queryVal)}`);
  };

  const getCourseTheme = (code = '') => {
    const c = code.toUpperCase();
    if (c.includes('B.TECH')) return { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe', icon: '💻' };
    if (c.includes('MBA')) return { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0', icon: '💼' };
    if (c.includes('MCA')) return { bg: '#faf5ff', color: '#6b21a8', border: '#e9d5ff', icon: '🖥️' };
    if (c.includes('PHARM')) return { bg: '#fff1f2', color: '#9f1239', border: '#fecdd3', icon: '💊' };
    return { bg: '#f8fafc', color: '#0f172a', border: '#cbd5e1', icon: '📚' };
  };

  return (
    <>
      <div className="hero-human">
        <div className="hero-content">
          <div className="hero-badge">🎓 AKTU End-Sem Exam Repository (2018–2026)</div>
          <h1>AKTU Previous Year Question Papers</h1>
          <p>Instant free PDF views and downloads for B.Tech, MBA, MCA, B.Pharm & M.Tech semester examinations. No sign-up required to download.</p>

          <form onSubmit={search} role="search" className="hero-search-form">
            <input
              name="q"
              type="search"
              placeholder="Search by Subject Name or Code (e.g. KCS301, Engineering Maths, PPS)"
              aria-label="Subject name or code"
              required
              minLength={2}
              maxLength={60}
            />
            <button type="submit">🔍 Search Papers</button>
          </form>

          {/* Real-time Feature Stats Bar */}
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-num">📑 1,200+</span>
              <span className="stat-text">Question Papers</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-num">🏛️ All Courses</span>
              <span className="stat-text">B.Tech, MBA, MCA, B.Pharm</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-num">⚡ 1-Click Free</span>
              <span className="stat-text">Direct PDF Download</span>
            </div>
          </div>
        </div>
      </div>

      <main>
        {notice.value && <div className="alert alert-success" role="status">📢 <strong>Announcement:</strong> {notice.value}</div>}

        <section style={{ marginBottom: '2.5rem' }}>
          <div className="section-header">
            <div>
              <h2>🎓 Browse By Course</h2>
              <p className="section-subtitle">Select your academic course to filter subjects and semester question papers</p>
            </div>
            <Link to="/search" className="btn btn-secondary btn-sm">View All Courses →</Link>
          </div>

          <div className="grid grid-cards">
            {courses.map((c) => {
              const theme = getCourseTheme(c.code);
              return (
                <Link className="card course-card-human" key={c._id} to={`/search?courseId=${c._id}`} style={{ borderLeft: `5px solid ${theme.color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span className="course-icon">{theme.icon}</span>
                    <span className="badge" style={{ backgroundColor: theme.bg, color: theme.color, border: `1px solid ${theme.border}`, fontWeight: 700 }}>
                      {c.code}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem' }}>{c.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: 'auto' }}>
                    Browse Papers ➔
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section style={{ marginBottom: '3rem' }}>
          <div className="section-header">
            <div>
              <h2>⚡ Latest Uploaded Question Papers</h2>
              <p className="section-subtitle">Recently uploaded end-semester question papers with verified PDF files</p>
            </div>
            <Link to="/search?sort=new" className="btn btn-secondary btn-sm">View All Archives →</Link>
          </div>

          <Papers query="sort=new" />
        </section>

        {/* Human Student Community Feature Highlights Section */}
        <section className="features-section">
          <h2>💡 Why Students Trust AKTU PYQ Portal?</h2>
          <div className="grid grid-cards" style={{ marginTop: '1.5rem' }}>
            <div className="card feature-box">
              <span className="feature-icon">⚡</span>
              <h3>No Sign-Up Needed</h3>
              <p>Download or view any question paper instantly without creating an account or logging in.</p>
            </div>
            <div className="card feature-box">
              <span className="feature-icon">📄</span>
              <h3>Regular & Carryover Papers</h3>
              <p>Includes Regular semester exams, Carryover (COP), Special back papers, and midterm test papers.</p>
            </div>
            <div className="card feature-box">
              <span className="feature-icon">📱</span>
              <h3>Mobile & Tablet Ready</h3>
              <p>High quality PDF reader built-in. Read papers smoothly on any Android or iOS device.</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
