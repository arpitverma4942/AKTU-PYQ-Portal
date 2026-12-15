import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api.js';
import useList from '../../hooks/useList.js';
import Dashboard from './Dashboard.jsx';
import Select from '../../components/Select.jsx';

const post = (url, form, extra) => api.post(`/student/${url}`, { ...Object.fromEntries(new FormData(form)), ...extra });

export default function Account() {
  const path = useLocation().pathname.slice(1);
  const [token] = useState(() => window.location.hash.slice(1));
  const [mode, setMode] = useState('login');
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);
  const [v, setV] = useState({});

  const courses = useList('/courses');
  const branches = useList(v.courseId && `/branches?courseId=${v.courseId}`);
  const semesters = useList(v.branchId && `/semesters?courseId=${v.courseId}&branchIds=${v.branchId}`);

  useEffect(() => {
    api.get('/student/profile').then((r) => setStudent(r.data)).catch(() => {});
  }, []);

  // Auto-verify email when opening verify-email link with token
  useEffect(() => {
    if (path === 'verify-email' && token) {
      api.post('/student/verify-email', { token })
        .then(({ data }) => {
          setMessage(data.message || 'Email address verified successfully. You can now log in.');
          setIsSuccess(true);
        })
        .catch((err) => {
          setMessage(err.response?.data?.message || 'Verification link is invalid or has expired.');
          setIsSuccess(false);
        });
    }
  }, [path, token]);

  const submit = (action) => async (e) => {
    e.preventDefault();
    const form = e.target;
    const pwd = form.password?.value;
    const confirmPwd = form.confirmPassword?.value;

    if (mode === 'register' || path === 'reset-password') {
      if (pwd && confirmPwd && pwd !== confirmPwd) {
        setMessage('Passwords do not match.');
        setIsSuccess(false);
        return;
      }
    }

    try {
      const { data } = await action(form);
      setMessage(data.message || 'Operation completed successfully.');
      setIsSuccess(true);
      if (mode === 'register') {
        form.reset();
        setV({});
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setMessage(error.response?.data?.message || 'An error occurred. Please check your inputs.');
      setIsSuccess(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const page = (title, children) => (
    <main style={{ maxWidth: mode === 'register' ? '54rem' : '35rem', transition: 'max-width 0.3s ease' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{title}</h1>
        {message && (
          <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`} role="status" style={{ marginBottom: '1.5rem' }}>
            {message}
          </div>
        )}
        {children}
      </div>
    </main>
  );

  if (path === 'verify-email') {
    return page('📧 Email Verification', (
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          {isSuccess && message ? 'Your email has been verified!' : 'Processing your email verification...'}
        </p>
        <button className="btn btn-primary" onClick={() => window.location.href = '/account'}>
          Go to Student Login
        </button>
      </div>
    ));
  }

  if (path === 'reset-password') {
    return page('🔑 Reset Password', (
      <form onSubmit={submit((f) => post('reset-password', f, { token }))}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>New Password *</label>
          <input name="password" type="password" placeholder="••••••••" minLength={8} maxLength={72} required />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Must contain 8+ chars (A-Z, a-z, 0-9, symbol)</span>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Confirm New Password *</label>
          <input name="confirmPassword" type="password" placeholder="••••••••" minLength={8} maxLength={72} required />
        </div>
        <button className="btn btn-primary" style={{ width: '100%' }}>Update Password</button>
      </form>
    ));
  }

  if (student) {
    return (
      <Dashboard
        student={student}
        onLogout={() => {
          setStudent(null);
          setMessage('Logged out successfully.');
          setIsSuccess(true);
        }}
      />
    );
  }

  const forms = {
    login: ['Sign In', async (f) => {
      await post('login', f);
      const r = await api.get('/student/profile');
      setStudent(r.data);
      return { data: { message: 'Logged in successfully!' } };
    }],
    register: ['Create Account', (f) => post('register', f, { ...v, acceptTerms: f.terms?.checked })],
    'forgot-password': ['Send Reset Link', (f) => post('forgot-password', f)],
    'resend-verification': ['Resend Verification Link', (f) => post('resend-verification', f)],
  };

  return page('🎓 Student Portal', (
    <>
      {/* Tab Buttons Container */}
      <div className="account-tabs">
        {Object.keys(forms).map((m) => (
          <button
            key={m}
            type="button"
            className={`btn ${m === mode ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setMode(m); setMessage(''); }}
          >
            {m === 'login' ? 'Sign In' : m === 'register' ? 'Register' : m === 'forgot-password' ? 'Forgot Password' : 'Resend Email'}
          </button>
        ))}
      </div>

      <form key={mode} onSubmit={submit(forms[mode][1])}>
        {mode === 'register' ? (
          <>
            {/* 2-Column Grid for Registration Input Fields */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Full Name *</label>
                <input
                  name="name"
                  placeholder="e.g. Rahul Sharma"
                  minLength={2}
                  maxLength={60}
                  onInput={(e) => { e.target.value = e.target.value.replace(/[^A-Za-z ]/g, ''); }}
                  title="Name can contain only alphabets and spaces"
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email Address *</label>
                <input
                  name="email"
                  type="email"
                  placeholder="student@example.com"
                  maxLength={100}
                  pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                  title="Please enter a valid email address (e.g. name@example.com)"
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Password *</label>
                <input name="password" type="password" placeholder="••••••••" minLength={8} maxLength={72} required />
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', display: 'block' }}>
                  8+ chars (include A-Z, a-z, 0-9 & symbol)
                </span>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Confirm Password *</label>
                <input name="confirmPassword" type="password" placeholder="••••••••" minLength={8} maxLength={72} required />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>College Name (Optional)</label>
                <input name="collegeName" placeholder="e.g. IET Lucknow" maxLength={100} />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Mobile Number (Optional)</label>
                <input
                  name="mobile"
                  type="tel"
                  placeholder="10 digit mobile number"
                  maxLength={10}
                  onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}
                  title="Mobile number must contain only 10 digits"
                />
              </div>
            </div>

            {/* Academic Course Dropdowns in 3 columns */}
            <div className="filters-card" style={{ padding: '0.85rem', marginBottom: '1rem' }}>
              <span className="select-title" style={{ display: 'block', marginBottom: '0.5rem' }}>Academic Course Details (Optional)</span>
              <div className="grid grid-5">
                <Select label="Course" items={courses} value={v.courseId} onChange={(courseId) => setV({ courseId })} placeholder="Select Course" />
                <Select label="Branch" items={branches} value={v.branchId} onChange={(branchId) => setV({ courseId: v.courseId, branchId })} placeholder="Select Branch" disabledText={!v.courseId ? "Select Course first" : "No branches"} />
                <Select label="Semester" items={semesters} text={(s) => `Semester ${s.number}`} value={v.semesterId} onChange={(semesterId) => setV({ ...v, semesterId })} placeholder="Select Semester" disabledText={!v.branchId ? "Select Branch first" : "No semesters"} />
              </div>
            </div>

            {/* Terms & Conditions Checkbox */}
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.875rem', marginBottom: '1.25rem', fontWeight: 500 }}>
              <input name="terms" type="checkbox" required /> I accept the Terms & Conditions
            </label>
          </>
        ) : (
          /* Login / Forgot Password Single-Column Compact Form */
          <>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email Address *</label>
              <input
                name="email"
                type="email"
                placeholder="student@example.com"
                maxLength={100}
                pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                title="Please enter a valid email address (e.g. name@example.com)"
                required
              />
            </div>

            {mode === 'login' && (
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Password *</label>
                <input name="password" type="password" placeholder="••••••••" minLength={8} maxLength={72} required />
              </div>
            )}
          </>
        )}

        <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}>
          {forms[mode][0]}
        </button>
      </form>
    </>
  ));
}
