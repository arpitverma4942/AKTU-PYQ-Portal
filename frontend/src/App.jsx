import { Routes, Route, NavLink } from 'react-router-dom';
import Search from './pages/public/Search.jsx';
import Viewer from './pages/public/Viewer.jsx';
import { About, Contact } from './pages/public/Info.jsx';
import Home from './pages/public/Home.jsx';
import Admin from './pages/admin/Admin.jsx';
import AdminReset from './pages/admin/AdminReset.jsx';
import Account from './pages/student/Account.jsx';

export default function App() {
  return (
    <>
    <nav>
      <NavLink to="/" className="brand">
        <span className="brand-icon">🎓</span>
        <span>AKTU PYQ Portal</span>
      </NavLink>
      <NavLink to="/search">Search PYQ</NavLink>
      <NavLink to="/about">About</NavLink>
      <NavLink to="/contact">Contact</NavLink>
      <NavLink to="/account">Login / Register</NavLink>
    </nav>
    <Routes>
      <Route path="/search" element={<Search />} />
      <Route path="/paper/:id" element={<Viewer />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin-reset" element={<AdminReset />} />
      {['/account', '/verify-email', '/reset-password'].map((p) => <Route key={p} path={p} element={<Account />} />)}
      <Route path="*" element={<Home />} />
    </Routes>
    <footer>AKTU PYQ Portal. Student community resource. Not officially affiliated with AKTU.</footer>
    </>
  );
}
