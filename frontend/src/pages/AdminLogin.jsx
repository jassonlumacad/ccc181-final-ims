import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Modal from '../components/Modal';
import EyeIcon from '../components/EyeIcon';
import RoleSwitch from '../components/RoleSwitch';
import { users } from '../data/mockData';
import { getPassword } from '../data/authStore';
import '../login.css';
import '../admin-login.css';

const isAdmin = (u) => String(u.role).toLowerCase() === 'admin';
const adminAccounts = users.filter(isAdmin);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HELP_ITEMS = [
  { title: 'Appointments', text: "View today's bookings and update appointment statuses." },
  { title: 'Patient Records', text: 'Search, view, and manage patient information and visit records.' },
  { title: 'Medicine Inventory', text: 'Manage medicines, monitor stock, and record issuances.' },
  { title: 'Medical Documents', text: 'Prepare, issue, and print medical documents.' },
  { title: 'Account & Login', text: 'Change your password to keep your account secure.' },
];

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
function ShieldIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [credError, setCredError] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Already logged in as admin? Skip the login screen
  try {
    const current = JSON.parse(localStorage.getItem('user'));
    if (current && isAdmin(current)) return <Navigate to="/admin/dashboard" replace />;
  } catch {
    // ignore broken data
  }

  function handleSubmit(e) {
    e.preventDefault();
    setBanner('');
    setCredError(false);

    const next = {};
    if (!email.trim()) next.email = 'This field is required.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Please enter a valid value.';
    if (!password) next.password = 'This field is required.';
    setErrors(next);

    if (Object.keys(next).length > 0) {
      setBanner('Please complete the required fields.');
      return;
    }

    const account = adminAccounts.find(
      (a) =>
        a.email.toLowerCase() === email.trim().toLowerCase() &&
        getPassword(a.email, a.password) === password
    );

    if (!account) {
      setCredError(true);
      setBanner('Invalid login credentials. Please try again.');
      return;
    }

    // Save the admin (without the password) as the logged-in user
    const safe = { ...account, role: 'admin' };
    delete safe.password;
    localStorage.setItem('user', JSON.stringify(safe));
    navigate('/admin/dashboard', { replace: true });
  }

  return (
    <>
      <div className="auth auth-admin">
        {/* ---------- Brand panel (desktop only) ---------- */}
        <aside className="auth-brand">
          <div className="auth-brand-top">
            <img src={logo} alt="IMS logo" className="auth-logo" />
            <span className="auth-brand-name">Infirmary Admin</span>
          </div>

          <div className="auth-brand-copy">
            <span className="admin-pill admin-pill-dark">
              <ShieldIcon /> Staff only
            </span>
            <h2>Run the clinic from one workspace.</h2>
            <ul>
              <li>Manage today's appointments</li>
              <li>Keep patient and medicine records current</li>
              <li>Issue and print medical documents</li>
            </ul>
          </div>

          <svg className="auth-ecg" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
            <path
              pathLength="1"
              d="M0 70 H150 q10 -14 20 0 H200 L212 76 L228 14 L244 108 L256 70 H290 q18 -26 36 0 H600"
            />
          </svg>
        </aside>

        {/* ---------- Form side ---------- */}
        <main className="auth-main">
          <button type="button" className="auth-help" onClick={() => setShowHelp(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
              <path d="M12 17h.01" />
            </svg>
            Help
          </button>

          <div className="auth-card">
            {/* Shown on phones/tablets, where the brand panel is hidden */}
            <div className="auth-mobile-brand">
              <img src={logo} alt="IMS logo" className="auth-logo" />
              <span>Infirmary Admin</span>
            </div>

            <RoleSwitch active="admin" />

            <span className="admin-pill">
              <ShieldIcon /> Staff only
            </span>
            <h1 className="auth-title">Welcome back!</h1>
            <p className="auth-sub">Sign in to manage appointments, patient records and medicines.</p>

            {banner && <div className="auth-alert" role="alert">{banner}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="auth-field">
                <label htmlFor="admin-email">Username / Email</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><MailIcon /></span>
                  <input
                    id="admin-email"
                    className={`auth-input ${errors.email || credError ? 'error' : ''}`}
                    type="email"
                    autoComplete="username"
                    placeholder="e.g. nurse.admin@msun.edu.ph"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {errors.email && <div className="auth-error">{errors.email}</div>}
              </div>

              <div className="auth-field">
                <label htmlFor="admin-password">Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    id="admin-password"
                    className={`auth-input has-toggle ${errors.password || credError ? 'error' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
                {errors.password && <div className="auth-error">{errors.password}</div>}
              </div>

              <button type="submit" className="auth-btn">Login</button>
            </form>

            <p className="auth-switch">
              Not staff? <Link to="/" className="auth-link">Go to patient login</Link>
            </p>

            <p className="auth-privacy">
              <ShieldIcon />
              Credentials are assigned by the system administrator.
            </p>
          </div>
        </main>
      </div>

      {showHelp && (
        <Modal onClose={() => setShowHelp(false)}>
          <div className="modal-head">
            <h3>Help</h3>
          </div>
          <p className="modal-sub">Quick guide to using InfirmarySync.</p>
          {HELP_ITEMS.map((h) => (
            <div className="help-row" key={h.title}>
              <div>
                <strong>{h.title}</strong>
                {h.text}
              </div>
            </div>
          ))}
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setShowHelp(false)}>
            Got it
          </button>
        </Modal>
      )}
    </>
  );
}