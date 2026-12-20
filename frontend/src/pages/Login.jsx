import Icon from '../components/Icon';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { users } from '../data/mockData';
import Modal from '../components/Modal';
import logo from '../assets/logo.jpg';
import msun from '../assets/msun-logo.png';
import photo from '../assets/infirmary.jpg';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import '../login.css';
import { homeFor } from '../data/roleHome';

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

    // The account's role decides where it lands (see data/roleHome.js)
    navigate(homeFor(user.role));
  }

  return (
    <>
      {showLoggedOut && (
        <div className="auth-toast" role="status">
          {t('login.loggedOut')}
        </div>
      )}

      <div className="auth">
        {/* ---------- Top bar ---------- */}
        <header className="auth-top">
          <Link to="/" className="auth-top-brand">
            <img src={msun} alt="Mindanao State University at Naawan seal" className="auth-seal" />
            <span className="auth-brand-divider" aria-hidden="true" />
            <img src={logo} alt="" className="auth-logo" />
            <div>
              <div className="auth-top-name">{t('login.brandName')}</div>
              <div className="auth-top-sub">{t('landing.brandSub')}</div>
            </div>
          </Link>

          <nav className="auth-top-nav">
            <Link to="/#services" className="auth-nav-link">{t('landing.about')}</Link>
            <button type="button" className="auth-help" onClick={() => setShowHelp(true)} aria-label={t('common.help')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
                <path d="M12 17h.01" />
              </svg>
              <span className="auth-help-label">{t('common.help')}</span>
            </button>
            <span className="auth-top-divider" aria-hidden="true" />
            <LanguageSwitcher />
          </nav>
        </header>

        <div className="auth-body">
          {/* ---------- Brand panel (desktop only) ---------- */}
          <aside className="auth-brand">
            <div className="auth-brand-copy">
              <div className="auth-eyebrow">{t('landing.office')}</div>
              <h2>{t('login.brandTitle')}</h2>
              <p>{t('login.heroText')}</p>
            </div>
            <div className="auth-brand-photo">
              <img src={photo} alt="" />
            </div>
          </aside>

          {/* ---------- Form side ---------- */}
          <main className="auth-main">
            <div className="auth-card">
              <Link to="/" className="auth-back">
                <span aria-hidden="true">←</span> {t('login.backHome')}
              </Link>

              <h1 className="auth-title">{t('login.title')}</h1>
              <p className="auth-sub">{t('login.subtitle')}</p>

              {formError && <div className="auth-alert" role="alert">{t(formError)}</div>}

              <form onSubmit={handleLogin} noValidate>
                <div className="auth-field">
                  <label htmlFor="email">{t('login.email')}</label>
                  <input
                    id="email"
                    className={`auth-input ${errors.email ? 'error' : ''}`}
                    type="email"
                    autoComplete="email"
                    placeholder={t('login.emailPh')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {errors.email && <div className="auth-error">{t(errors.email)}</div>}
                </div>

                <div className="auth-field">
                  <div className="auth-label-row">
                    <label htmlFor="password">{t('login.password')}</label>
                    <Link to="/forgot-password" className="auth-link">{t('login.forgot')}</Link>
                  </div>
                  <div className="auth-input-wrap">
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
                      {showPassword ? t('login.hide') : t('login.show')}
                    </button>
                  </div>
                  {errors.password && <div className="auth-error">{t(errors.password)}</div>}
                </div>

                <button type="submit" className="auth-btn">{t('login.submit')}</button>
              </form>

              <p className="auth-switch">
                {t('login.newHere')} <Link to="/register" className="auth-link">{t('login.createAccount')}</Link>
              </p>

              <p className="auth-privacy">{t('login.privacyNote')}</p>
            </div>
          </main>
        </div>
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