import Icon from '../components/Icon';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { users } from '../data/mockData';
import Modal from '../components/Modal';
import RoleSwitch from '../components/RoleSwitch';
import logo from '../assets/logo.jpg';
import EyeIcon from '../components/EyeIcon';
import '../login.css';

/* Small inline icons so we don't depend on names missing from your Icon component */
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

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [showLoggedOut, setShowLoggedOut] = useState(Boolean(location.state?.loggedOut));

  // The "logged out" message is a toast that dismisses itself
  useEffect(() => {
    if (!showLoggedOut) return;
    const t = setTimeout(() => setShowLoggedOut(false), 4000);
    return () => clearTimeout(t);
  }, [showLoggedOut]);

  function validate() {
    const e = {};
    if (!email.trim()) e.email = 'This field is required';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Please enter a valid email address';
    if (!password) e.password = 'This field is required';
    return e;
  }

  function handleLogin(ev) {
    ev.preventDefault();
    setFormError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = [...users, ...registered].find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      setFormError('Invalid email or password. Please try again.');
      return;
    }

    // Staff accounts must use the Staff / Admin login
    if (String(user.role).toLowerCase() === 'admin') {
      setFormError('This is a staff account. Please use the Staff / Admin login.');
      return;
    }

    localStorage.setItem('user', JSON.stringify(user));
    navigate('/patient/dashboard');
  }

  return (
    <>
      {showLoggedOut && (
        <div className="auth-toast" role="status">
          You have been logged out successfully.
        </div>
      )}

      <div className="auth">
        {/* ---------- Brand panel (desktop only) ---------- */}
        <aside className="auth-brand" aria-hidden="false">
          <div className="auth-brand-top">
            <img src={logo} alt="IMS logo" className="auth-logo" />
            <span className="auth-brand-name">Infirmary Management System</span>
          </div>

          <div className="auth-brand-copy">
            <h2>Your clinic visits, all in one place.</h2>
            <ul>
              <li>Book an appointment in a few taps</li>
              <li>Check the status of every request</li>
              <li>Print the documents the clinic issues you</li>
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
              <span>Infirmary Management System</span>
            </div>

            <RoleSwitch active="patient" />

            <h1 className="auth-title">Welcome back!</h1>
            <p className="auth-sub">Sign in to book appointments and view your records.</p>

            {formError && <div className="auth-alert" role="alert">{formError}</div>}

            <form onSubmit={handleLogin} noValidate>
              <div className="auth-field">
                <label htmlFor="email">Email address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><MailIcon /></span>
                  <input
                    id="email"
                    className={`auth-input ${errors.email ? 'error' : ''}`}
                    type="email"
                    autoComplete="email"
                    placeholder="e.g. juan@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {errors.email && <div className="auth-error">{errors.email}</div>}
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="password">Password</label>
                  <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
                </div>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    id="password"
                    className={`auth-input has-toggle ${errors.password ? 'error' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-toggle"
                    onClick={() => setShowPassword(!showPassword)}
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
              New here? <Link to="/register" className="auth-link">Create an account</Link>
            </p>

            <p className="auth-privacy">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
              </svg>
              Your health information stays private.
            </p>
          </div>
        </main>
      </div>

      {showHelp && (
        <Modal onClose={() => setShowHelp(false)}>
          <div className="modal-head">
            <h3>Help</h3>
            <button className="modal-close" onClick={() => setShowHelp(false)} aria-label="Close">
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="modal-sub">Quick guide to using IMS.</p>

          <div className="help-row">
            <Icon name="calendar" size={16} />
            <div><strong>Book Appointment</strong>Choose a purpose, date, and time for your visit.</div>
          </div>
          <div className="help-row">
            <Icon name="clock" size={16} />
            <div><strong>Appointment History</strong>Track, search, and cancel your appointments.</div>
          </div>
          <div className="help-row">
            <Icon name="file" size={16} />
            <div><strong>Medical Documents</strong>View and print documents issued to you.</div>
          </div>
          <div className="help-row">
            <Icon name="user" size={16} />
            <div><strong>Account &amp; Login</strong>Register with any email you check regularly and reset your password if needed.</div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowHelp(false)}>
            Got it
          </button>
        </Modal>
      )}
    </>
  );
}