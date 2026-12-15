import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Search from './pages/public/Search.jsx';
import Viewer from './pages/public/Viewer.jsx';
import { About, Contact } from './pages/public/Info.jsx';
import Home from './pages/public/Home.jsx';
import Admin from './pages/admin/Admin.jsx';
import AdminReset from './pages/admin/AdminReset.jsx';
import Account from './pages/student/Account.jsx';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {/* Top University Utility Notification Bar */}
      <div className="top-bar">
        <div className="top-bar-content">
          <span>🏛️ <strong>AKTU Student Resource Portal</strong> — Dr. A.P.J. Abdul Kalam Technical University Question Papers Repository</span>
          <div className="top-bar-links">
            <NavLink to="/about">About Archive</NavLink>
            <span>|</span>
            <NavLink to="/contact">Need Help?</NavLink>
          </div>
        </div>
      </div>

      <nav>
        <NavLink to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">🎓</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.1 }}>AKTU PYQ Portal</span>
            <span style={{ fontSize: '0.725rem', color: '#cbd5e1', fontWeight: 500, letterSpacing: '0.04em' }}>AKTU STUDENT COMMUNITY</span>
          </div>
        </NavLink>

        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          className="hamburger-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        {/* Navigation Links */}
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/search" onClick={closeMenu}>Search PYQs 🔎</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
          <NavLink to="/account" className="btn-nav-login" onClick={closeMenu}>Student Zone 👤</NavLink>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/paper/:id" element={<Viewer />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin-reset" element={<AdminReset />} />
        {['/account', '/verify-email', '/reset-password'].map((p) => <Route key={p} path={p} element={<Account />} />)}
        <Route path="*" element={<Home />} />
      </Routes>

      <footer>
        <div className="footer-content">
          <div className="footer-brand">
            <h3>🎓 AKTU PYQ Portal</h3>
            <p>Independent academic paper repository for Dr. A.P.J. Abdul Kalam Technical University (AKTU) students. Helping students prepare for end-semester exams with free, instant access to previous year question papers.</p>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <NavLink to="/search" onClick={closeMenu}>Browse All Papers</NavLink>
            <NavLink to="/account" onClick={closeMenu}>Student Dashboard</NavLink>
            <NavLink to="/about" onClick={closeMenu}>About Portal</NavLink>
            <NavLink to="/contact" onClick={closeMenu}>Contact Support</NavLink>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AKTU PYQ Portal. Student Community Initiative. Not officially affiliated with AKTU University.</p>
        </div>
      </footer>
    </>
  );
}
