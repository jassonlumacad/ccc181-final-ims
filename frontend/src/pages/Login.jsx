import Icon from '../components/Icon';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { users } from '../data/mockData';
import Modal from '../components/Modal';
import logo from '../assets/logo.jpg';
import EyeIcon from '../components/EyeIcon';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import '../login.css';

/* Roles that land on the admin side. Everything else is a patient. */
const STAFF_ROLES = ['admin', 'doctor', 'dentist', 'nurse', 'clerk'];
const isStaff = (role) => STAFF_ROLES.includes(String(role).toLowerCase());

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
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  // errors / formError store translation KEYS, so they re-translate when the language changes
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [showLoggedOut, setShowLoggedOut] = useState(Boolean(location.state?.loggedOut));

  // The "logged out" message is a toast that dismisses itself
  useEffect(() => {
    if (!showLoggedOut) return;
    const timer = setTimeout(() => setShowLoggedOut(false), 4000);
    return () => clearTimeout(timer);
  }, [showLoggedOut]);

  function validate() {
    const e = {};
    if (!email.trim()) e.email = 'login.errRequired';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'login.errEmail';
    if (!password) e.password = 'login.errRequired';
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
      setFormError('login.errInvalid');
      return;
    }

    localStorage.setItem('user', JSON.stringify(user));

    // One login for everyone: the account's role decides where they land
    navigate(isStaff(user.role) ? '/admin/dashboard' : '/patient/dashboard');
  }

  return (
    <>
      {showLoggedOut && (
        <div className="auth-toast" role="status">
          {t('login.loggedOut')}
        </div>
      )}

      <div className="auth">
        {/* ---------- Brand panel (desktop only) ---------- */}
        <aside className="auth-brand" aria-hidden="false">
          <div className="auth-brand-top">
            <img src={logo} alt="IMS logo" className="auth-logo" />
            <span className="auth-brand-name">{t('login.brandName')}</span>
          </div>

          <div className="auth-brand-copy">
            <h2>{t('login.brandTitle')}</h2>
            <ul>
              <li>{t('login.brandPoint1')}</li>
              <li>{t('login.brandPoint2')}</li>
              <li>{t('login.brandPoint3')}</li>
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
          {/* Language selector: top of the form side, left of the Help button */}
          <LanguageSwitcher className="lang-switch--floating" />

          <button type="button" className="auth-help" onClick={() => setShowHelp(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
              <path d="M12 17h.01" />
            </svg>
            {t('common.help')}
          </button>

          <div className="auth-card">
            {/* Shown on phones/tablets, where the brand panel is hidden */}
            <div className="auth-mobile-brand">
              <img src={logo} alt="IMS logo" className="auth-logo" />
              <span>{t('login.brandName')}</span>
            </div>

            <h1 className="auth-title">{t('login.title')}</h1>
            <p className="auth-sub">{t('login.subtitle')}</p>

            {formError && <div className="auth-alert" role="alert">{t(formError)}</div>}

            <form onSubmit={handleLogin} noValidate>
              <div className="auth-field">
                <label htmlFor="email">{t('login.email')}</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><MailIcon /></span>
                  <input
                    id="email"
                    className={`auth-input ${errors.email ? 'error' : ''}`}
                    type="email"
                    autoComplete="email"
                    placeholder={t('login.emailPlaceholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {errors.email && <div className="auth-error">{t(errors.email)}</div>}
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="password">{t('login.password')}</label>
                  <Link to="/forgot-password" className="auth-link">{t('login.forgot')}</Link>
                </div>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    id="password"
                    className={`auth-input has-toggle ${errors.password ? 'error' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('login.passwordPlaceholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                  >
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
                {errors.password && <div className="auth-error">{t(errors.password)}</div>}
              </div>

              <button type="submit" className="auth-btn">{t('login.submit')}</button>
            </form>

            <p className="auth-switch">
              {t('login.newHere')} <Link to="/register" className="auth-link">{t('login.createAccount')}</Link>
            </p>

            <p className="auth-privacy">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
              </svg>
              {t('login.privacy')}
            </p>
          </div>
        </main>
      </div>

      {showHelp && (
        <Modal onClose={() => setShowHelp(false)}>
          <div className="modal-head">
            <h3>{t('common.help')}</h3>
            <button className="modal-close" onClick={() => setShowHelp(false)} aria-label={t('common.close')}>
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="modal-sub">{t('login.helpSub')}</p>

          <div className="help-row">
            <Icon name="calendar" size={16} />
            <div><strong>{t('login.helpAppointments')}</strong>{t('login.helpAppointmentsText')}</div>
          </div>
          <div className="help-row">
            <Icon name="file" size={16} />
            <div><strong>{t('login.helpDocs')}</strong>{t('login.helpDocsText')}</div>
          </div>
          <div className="help-row">
            <Icon name="user" size={16} />
            <div><strong>{t('login.helpAccount')}</strong>{t('login.helpAccountText')}</div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowHelp(false)}>
            {t('login.gotIt')}
          </button>
        </Modal>
      )}
    </>
  );
}